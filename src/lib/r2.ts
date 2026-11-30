import { S3Client, HeadObjectCommand, ListBucketsCommand } from "@aws-sdk/client-s3";

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} environment variable is not defined.`);
  }
  return value;
}

export function getR2BucketName(): string {
  return getRequiredEnv("R2_BUCKET_NAME");
}

export function getPublicR2Url(key: string): string {
  const base = getRequiredEnv("R2_PUBLIC_URL").replace(/\/+$/, "");
  const cleanKey = key.replace(/^\/+/, "");
  return `${base}/${cleanKey}`;
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Hex(message: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(message));
  return toHex(digest);
}

async function hmacSha256(key: ArrayBuffer | Uint8Array, message: string): Promise<ArrayBuffer> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    key instanceof Uint8Array ? (key.buffer as ArrayBuffer) : key,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message));
}

async function getSigV4SigningKey(
  secretAccessKey: string,
  dateStamp: string,
  region: string,
  service: string
): Promise<ArrayBuffer> {
  const kDate = await hmacSha256(new TextEncoder().encode(`AWS4${secretAccessKey}`), dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  return hmacSha256(kService, "aws4_request");
}

export async function createPresignedUploadUrl(
  key: string,
  _contentType: string,
  expiresInSeconds = 60
): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const endpoint = getRequiredEnv("R2_ENDPOINT").replace(/\/+$/, "");
  const accessKeyId = getRequiredEnv("R2_ACCESS_KEY_ID");
  const secretAccessKey = getRequiredEnv("R2_SECRET_ACCESS_KEY");
  const bucket = getR2BucketName();
  const cleanKey = key.replace(/^\/+/, "");

  const parsedEndpoint = new URL(endpoint);
  const host = parsedEndpoint.host;
  const encodedKey = cleanKey.split("/").map(encodeRfc3986).join("/");
  const canonicalUri = `/${encodeRfc3986(bucket)}/${encodedKey}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(expiresInSeconds)],
    ["X-Amz-SignedHeaders", "host"],
  ];
  queryParams.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalQueryString = queryParams
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join("&");

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQueryString,
    `host:${host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join("\n");

  const signingKey = await getSigV4SigningKey(secretAccessKey, dateStamp, region, service);
  const signature = toHex(await hmacSha256(signingKey, stringToSign));

  const uploadUrl = `${endpoint}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  return {
    uploadUrl,
    publicUrl: getPublicR2Url(cleanKey),
    key: cleanKey,
  };
}

export function getR2Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: getRequiredEnv("R2_ENDPOINT"),
    credentials: {
      accessKeyId: getRequiredEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: getRequiredEnv("R2_SECRET_ACCESS_KEY"),
    },
  });
}

export async function objectExistsInR2(key: string, bucketOverride?: string): Promise<boolean> {
  const client = getR2Client();
  const bucket = bucketOverride || getR2BucketName();
  try {
    await client.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: key.replace(/^\/+/, ""),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export async function listR2Buckets(): Promise<string[]> {
  const client = getR2Client();
  const res = await client.send(new ListBucketsCommand({}));
  return (res.Buckets ?? []).map((b) => b.Name).filter((n): n is string => Boolean(n));
}

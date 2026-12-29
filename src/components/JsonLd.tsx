export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Catalog text must never close the script element.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

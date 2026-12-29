import JsonLd from "@/components/JsonLd";
import { CLIENT_PHONE, WHATSAPP_COUNTRY_CODE } from "@/lib/whatsapp";
import { brand } from "@/config/brand";
import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { getActiveProductsFromDb } from "@/lib/products";

export const revalidate = 120;

const title = `${brand.name} Surat | Sarees, Lehengas & Salwar Suits`;
const description = `Shop Banarasi and Kanjivaram silk sarees, bridal lehengas and designer salwar suits from ${brand.name} Surat. Delivery across India.`;
const url = `${brand.siteUrl}/`;
const image = `${url}images/products/kanjivaram-zari-tissue-4.jpg`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName: brand.name,
    images: [{ url: image, alt: `Kanjivaram silk saree from ${brand.name} Surat` }],
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const storeId = `${url}#store`;
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "OnlineStore",
      "@id": storeId,
      name: brand.name,
      url,
      logo: brand.siteUrl + brand.logo,
      email: brand.email,
      telephone: `+${WHATSAPP_COUNTRY_CODE}${CLIENT_PHONE}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Surat",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
    {
      "@type": "WebSite",
      name: brand.name,
      alternateName: `${brand.name} Surat`,
      url,
      publisher: { "@id": storeId },
    },
  ],
};

export default async function HomePage() {
  const products = await getActiveProductsFromDb();
  return (
    <>
      <JsonLd data={structuredData} />
      <HomeClient products={products} />
    </>
  );
}

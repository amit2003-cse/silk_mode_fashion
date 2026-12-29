import { brand } from "@/config/brand";
import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { getActiveProductsFromDb } from "@/lib/products";

export const revalidate = 120;

export const metadata: Metadata = {
  title: `${brand.name} Surat | Pure Handcrafted Silk Sarees & Ethnic Wear`,
  description:
    `Shop authentic Banarasi, Kanjivaram, Organza sarees, and bridal lehengas at manufacturer prices from ${brand.name} Surat. Direct artisan weaves & all-India delivery.`,
  keywords: [
    brand.name,
    `${brand.name} Surat`,
    "Surat silk sarees",
    "handcrafted sarees Surat",
    "bridal lehenga Surat",
    "designer salwar suits Surat",
    "Surat saree manufacturer",
  ],
  alternates: {
    canonical: `${brand.siteUrl}/`,
  },
  openGraph: {
    title: `${brand.name} Surat | Pure Handcrafted Silk Sarees & Ethnic Wear`,
    description:
      `Shop authentic Banarasi, Kanjivaram, Organza sarees, and bridal lehengas at manufacturer prices from ${brand.name} Surat. Direct artisan weaves & all-India delivery.`,
    url: `${brand.siteUrl}/`,
    siteName: brand.name,
    images: [
      {
        url: `${brand.siteUrl}/images/products/kanjivaram-zari-tissue-4.jpg`,
        width: 1200,
        height: 630,
        alt: `${brand.name} Surat - Handcrafted Silk Sarees`,
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} Surat | Pure Handcrafted Silk Sarees & Ethnic Wear`,
    description:
      `Shop authentic Banarasi, Kanjivaram, Organza sarees, and bridal lehengas at manufacturer prices from ${brand.name} Surat. Direct artisan weaves & all-India delivery.`,
    images: [`${brand.siteUrl}/images/products/kanjivaram-zari-tissue-4.jpg`],
  },
};

export default async function HomePage() {
  const products = await getActiveProductsFromDb();
  return <HomeClient products={products} />;
}


import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { getActiveProductsFromDb } from "@/lib/products";

export const revalidate = 120;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getActiveProductsFromDb();
  const paths = new Set([
    "/", "/collections", "/contact", "/shipping-policy",
    "/return-policy", "/privacy-policy", "/terms",
    ...products.map(({ slug }) => `/products/${slug}`),
  ]);

  return Array.from(paths, (path) => ({ url: brand.siteUrl + path }));
}

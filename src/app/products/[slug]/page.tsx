import { brand } from "@/config/brand";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getProductPageDataFromDb } from "@/lib/products";
import ProductDetailClient from "./ProductDetailClient";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductPageDataFromDb(slug);

  if (!product) {
    return {
      title: `Product Not Found | ${brand.name}`,
    };
  }

  return {
    title: `${product.name} | ${brand.name} Surat`,
    description: product.description,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | ${brand.name}`,
      description: product.description,
      images: [
        {
          url: product.images[0] || "/images/hero-banner-2.jpg",
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { product, relatedProducts } = await getProductPageDataFromDb(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} relatedProducts={relatedProducts} />;
}

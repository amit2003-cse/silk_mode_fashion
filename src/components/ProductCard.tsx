"use client";

import { brand } from "@/config/brand";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Zap } from "lucide-react";
import { SareeProduct } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: SareeProduct;
  onQuickView?: (product: SareeProduct) => void;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const router = useRouter();
  const { addToCart, buyNow } = useCart();
  const [imageError, setImageError] = useState(false);

  const formattedPrice = `Rs. ${product.price.toLocaleString("en-IN")}`;
  const formattedOriginalPrice = product.originalPrice
    ? `MRP ₹${product.originalPrice.toLocaleString("en-IN")}`
    : null;

  const defaultColor = product.colors?.[0];
  const isVariantInStock =
    product.inStock !== false && (defaultColor?.stock ?? 10) > 0;

  // Fallback image if remote URL fails
  const imageSource = imageError
    ? "/images/hero-banner-2.jpg"
    : product.images[0] || "/images/hero-banner-2.jpg";

  const productUrl = `/products/${product.slug}`;

  // Card click navigates to dedicated Product Detail Page
  const handleCardClick = (e: React.MouseEvent) => {
    // Only navigate if click wasn't on an interactive child element (button, a, input)
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("a")) {
      return;
    }
    router.push(productUrl);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group flex flex-col bg-white rounded-xl overflow-hidden border border-stone-200 hover:border-stone-400 shadow-2xs hover:shadow-lg transition-all duration-300 w-full min-w-0 cursor-pointer"
    >
      {/* Product Image Frame */}
      <Link
        href={productUrl}
        prefetch={false}
        className="relative aspect-[3/4] w-full bg-stone-100 overflow-hidden block"
      >
        <Image
          src={imageSource}
          alt={`${product.name} | ${brand.name} Surat`}
          fill
          onError={() => setImageError(true)}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />



        {/* Desktop Quick "View Details" Overlay Button */}
        <div className="hidden sm:block absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none">
          <div className="w-full py-2 px-3 rounded-lg bg-white/95 text-stone-800 text-xs font-semibold tracking-wider uppercase shadow-md text-center">
            View Details
          </div>
        </div>
      </Link>

      {/* Card Info Section */}
      <div className="p-2 sm:p-3.5 flex-1 flex flex-col justify-between bg-white min-w-0">
        <div className="min-w-0">
          {/* Category & SKU Code */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-stone-500 mb-1 truncate">
            <span className="truncate">{product.category}</span>
            {product.code && (
              <span className="hidden sm:inline text-[9px] uppercase font-mono text-stone-400 shrink-0 ml-1">
                {product.code}
              </span>
            )}
          </div>

          {/* Product Name */}
          <Link href={productUrl} prefetch={false} className="block group/link">
            <h3
              className="text-xs sm:text-sm font-medium text-stone-900 group-hover/link:text-[#58111A] line-clamp-1 sm:line-clamp-2 transition leading-snug"
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>

          {/* Price Container */}
          <div className="mt-1 sm:mt-1.5 flex items-baseline space-x-1.5 flex-wrap">
            {formattedOriginalPrice && (
              <span className="text-[10px] sm:text-xs text-stone-400 line-through">
                {formattedOriginalPrice}
              </span>
            )}
            <span className="text-xs sm:text-sm font-bold text-[#58111A]">
              {formattedPrice}
            </span>
          </div>
        </div>

        {/* Buy Now (Primary) + Add to Cart (Secondary) Actions */}
        <div className="mt-2.5 pt-2 border-t border-stone-100 space-y-1.5">
          <button
            type="button"
            disabled={!isVariantInStock}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(product, defaultColor?.name, 1);
            }}
            className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-2 sm:py-2 sm:px-3 rounded-lg bg-white hover:bg-stone-50 disabled:bg-stone-100 text-[#58111A] disabled:text-stone-400 border border-[#58111A]/30 disabled:border-stone-200 transition-all duration-200 text-[11px] sm:text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">{isVariantInStock ? "Add to Cart" : "Out of Stock"}</span>
          </button>

          <button
            type="button"
            disabled={!isVariantInStock}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              buyNow(product, defaultColor?.name, 1);
            }}
            className="w-full flex items-center justify-center space-x-1 py-1.5 px-2 sm:py-2 rounded-lg bg-[#58111A] hover:bg-[#430D14] disabled:bg-stone-300 text-white shadow-sm transition-all duration-200 text-[11px] sm:text-xs font-bold truncate cursor-pointer disabled:cursor-not-allowed"
          >
            <Zap className="w-3 h-3 shrink-0" />
            <span className="truncate">Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

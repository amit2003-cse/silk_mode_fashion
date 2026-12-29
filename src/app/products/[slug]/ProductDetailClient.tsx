"use client";

import { brand } from "@/config/brand";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MessageCircle,
  Share2,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  ChevronDown,
  Info,
  Maximize2,
  X,
  PhoneCall,
  Star,
  ShoppingBag,
  Zap,
  Ruler,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { SareeProduct } from "@/data/products";
import { getProductWhatsAppUrl } from "@/lib/whatsapp";
import { trackWhatsAppClick } from "@/lib/gtm";
import { useCart } from "@/context/CartContext";
import SizeChartModal from "@/components/SizeChartModal";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";

interface ProductDetailClientProps {
  product: SareeProduct;
  relatedProducts: SareeProduct[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addToCart, buyNow } = useCart();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product.colors?.[0]?.name
  );
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    product.sizes?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [activeTab, setActiveTab] = useState<"specs" | "story" | "care">("specs");

  // Next / Previous Image handlers for carousel & swipe
  const goToNextImage = () => {
    if (!product.images || product.images.length <= 1) return;
    setSelectedImageIdx((prev) => (prev + 1) % product.images.length);
  };

  const goToPrevImage = () => {
    if (!product.images || product.images.length <= 1) return;
    setSelectedImageIdx((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  // Touch Swipe handlers
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    });
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;
    const isHorizontalSwipe = Math.abs(distanceX) > Math.abs(distanceY);

    if (isHorizontalSwipe && Math.abs(distanceX) > 35) {
      if (distanceX > 0) {
        // Swiped left -> Next image
        goToNextImage();
      } else {
        // Swiped right -> Previous image
        goToPrevImage();
      }
    }
  };

  // Desktop Hover Zoom & Smooth 500% Lightbox Zoom states/refs
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [hoverOrigin, setHoverOrigin] = useState({ x: 50, y: 50 });
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const lightboxImgRef = useRef<HTMLDivElement | null>(null);
  const lightboxBoxRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    panX: number;
    panY: number;
    midX: number;
    midY: number;
  } | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  const clampPan = (px: number, py: number, z: number) => {
    const box = lightboxBoxRef.current;
    if (!box || z <= 1) return { x: 0, y: 0 };
    const maxX = ((z - 1) * box.clientWidth) / 2;
    const maxY = ((z - 1) * box.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, px)),
      y: Math.max(-maxY, Math.min(maxY, py)),
    };
  };

  const applyTransform = (animate: boolean) => {
    const el = lightboxImgRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" : "none";
    el.style.transform = `translate3d(${panRef.current.x}px, ${panRef.current.y}px, 0) scale(${zoomRef.current})`;
  };

  const setZoomSmooth = (nextZoom: number, animate = true, anchorX?: number, anchorY?: number) => {
    const clamped = Math.max(1, Math.min(5, nextZoom));
    const prevZoom = zoomRef.current;
    if (clamped === 1) {
      panRef.current = { x: 0, y: 0 };
    } else if (anchorX !== undefined && anchorY !== undefined && prevZoom > 0) {
      const ratio = clamped / prevZoom;
      const nextPan = clampPan(
        anchorX - (anchorX - panRef.current.x) * ratio,
        anchorY - (anchorY - panRef.current.y) * ratio,
        clamped
      );
      panRef.current = nextPan;
    } else {
      panRef.current = clampPan(panRef.current.x, panRef.current.y, clamped);
    }
    zoomRef.current = clamped;
    applyTransform(animate);
    setLightboxZoom(Math.round(clamped * 100) / 100);
  };

  useEffect(() => {
    zoomRef.current = 1;
    panRef.current = { x: 0, y: 0 };
    setLightboxZoom(1);
    applyTransform(false);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [selectedImageIdx, isLightboxOpen]);

  // Mouse Drag & Hover Zoom handlers for desktop preview
  const [mouseStartX, setMouseStartX] = useState<number | null>(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const didDragRef = useRef(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsMouseDown(true);
    setMouseStartX(e.clientX);
    didDragRef.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMouseDown && mouseStartX !== null && Math.abs(mouseStartX - e.clientX) > 10) {
      didDragRef.current = true;
    }
    // Disable hover zoom on touch devices or when hovering over buttons (arrows/share/fullscreen)
    if (
      (typeof window !== "undefined" && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) ||
      (e.target instanceof HTMLElement && e.target.closest("button"))
    ) {
      if (isHoverZooming) setIsHoverZooming(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setHoverOrigin({ x, y });
    setIsHoverZooming(true);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isMouseDown || mouseStartX === null) return;
    const distanceX = mouseStartX - e.clientX;
    if (Math.abs(distanceX) > 35) {
      if (distanceX > 0) {
        goToNextImage();
      } else {
        goToPrevImage();
      }
    }
    setIsMouseDown(false);
    setMouseStartX(null);
  };

  const handleMouseLeave = () => {
    setIsMouseDown(false);
    setMouseStartX(null);
    setIsHoverZooming(false);
  };

  // Format pricing
  const formattedPrice = `₹${product.price.toLocaleString("en-IN")}`;
  const formattedOriginalPrice = product.originalPrice
    ? `₹${product.originalPrice.toLocaleString("en-IN")}`
    : null;
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;
  const savingsAmount = product.originalPrice
    ? `₹${(product.originalPrice - product.price).toLocaleString("en-IN")}`
    : null;

  // Active image fallback
  const activeImage = imageError
    ? "/images/hero-banner-2.jpg"
    : product.images[selectedImageIdx] || product.images[0] || "/images/hero-banner-2.jpg";

  const productUrl = `${brand.siteUrl}/products/${product.slug}`;

  // Share handler
  const handleShare = async () => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        try {
          await navigator.share({
            title: `${product.name} | ${brand.name}`,
            text: `Look at this beautiful saree from ${brand.name}: ${product.name}`,
            url: productUrl,
          });
          return;
        } catch {
          // Fallback to clipboard
        }
      }
      navigator.clipboard.writeText(productUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  // WhatsApp link generator
  const currentWhatsAppUrl = getProductWhatsAppUrl({
    productUrl,
    name: product.name,
    price: product.price,
    category: product.category,
    code: product.code,
    color: selectedColor,
  });

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      {/* 1. Announcement Bar */}
      <AnnouncementBar />

      {/* 2. Header */}
      <Header />

      {/* 3. Breadcrumb & Navigation Bar */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between text-xs sm:text-sm text-stone-500 overflow-x-auto">
          <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
            <Link
              href="/"
              className="hover:text-[#58111A] transition flex items-center font-medium"
            >
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-stone-400" />
            <Link
              href="/collections"
              className="hover:text-[#58111A] transition font-medium"
            >
              Collections
            </Link>
            <ChevronRight className="w-3 h-3 text-stone-400" />
            <span className="text-stone-400 font-medium truncate max-w-[120px] sm:max-w-[200px]">
              {product.category}
            </span>
            <ChevronRight className="w-3 h-3 text-stone-400 hidden sm:inline" />
            <span className="text-[#58111A] font-semibold truncate max-w-[160px] sm:max-w-[240px] hidden sm:inline">
              {product.name}
            </span>
          </div>

          <Link
            href="/collections"
            className="inline-flex items-center space-x-1 text-xs font-semibold text-[#58111A] hover:underline shrink-0 ml-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Sarees</span>
          </Link>
        </div>
      </div>

      {/* 4. Main Product Details Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ================= LEFT COLUMN: MEDIA GALLERY ================= */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main Image Container with Hover Zoom, Touch & Drag Swipe */}
            <div
              className="relative aspect-[3/4] sm:aspect-[4/5] w-full rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-sm group select-none touch-pan-y cursor-zoom-in"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              onClick={() => {
                if (!didDragRef.current) setIsLightboxOpen(true);
              }}
            >
              <Image
                key={activeImage}
                src={activeImage}
                alt={product.name}
                fill
                priority
                onError={() => setImageError(true)}
                sizes="(max-width: 768px) 100vw, 55vw"
                style={
                  isHoverZooming
                    ? {
                        transform: "scale(2.2)",
                        transformOrigin: `${hoverOrigin.x}% ${hoverOrigin.y}%`,
                      }
                    : undefined
                }
                className="object-cover object-center transition-transform duration-150 ease-out pointer-events-none"
              />

              {/* Subtle Zoom Hint Badge */}
              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-black/55 backdrop-blur-xs text-white text-[10px] sm:text-[11px] font-medium px-3 py-1 rounded-full shadow-xs opacity-90 group-hover:opacity-0 transition-opacity">
                <ZoomIn className="w-3 h-3" />
                <span className="hidden md:inline">Hover to zoom · Click to enlarge</span>
                <span className="md:hidden">Tap to zoom</span>
              </div>
              {/* Prev / Next Navigation Arrows */}
              {product.images && product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onTouchStart={(e) => e.stopPropagation()}
                    onMouseMove={(e) => {
                      e.stopPropagation();
                      setIsHoverZooming(false);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsHoverZooming(false);
                      goToPrevImage();
                    }}
                    aria-label="Previous Image"
                    className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 text-stone-800" />
                  </button>

                  <button
                    type="button"
                    onTouchStart={(e) => e.stopPropagation()}
                    onMouseMove={(e) => {
                      e.stopPropagation();
                      setIsHoverZooming(false);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsHoverZooming(false);
                      goToNextImage();
                    }}
                    aria-label="Next Image"
                    className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 text-stone-800" />
                  </button>

                  {/* Image Counter Badge */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-black/60 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs pointer-events-none tracking-wide">
                    {selectedImageIdx + 1} / {product.images.length}
                  </div>
                </>
              )}



              {/* Floating Action Buttons on top-right */}
              <div className="absolute top-4 right-4 z-10 flex flex-col space-y-2">
                {/* Full-Screen Lightbox Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsLightboxOpen(true);
                  }}
                  aria-label="Enlarge Photo"
                  className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-stone-700 hover:text-[#58111A] hover:bg-white shadow-md transition cursor-pointer"
                  title="View Fullscreen"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShare();
                  }}
                  aria-label="Share Saree"
                  className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-stone-700 hover:text-[#58111A] hover:bg-white shadow-md transition cursor-pointer"
                  title="Share Link"
                >
                  {isCopied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Thumbnail Strip */}
            {product.images && product.images.length > 1 && (
              <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-thin">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      selectedImageIdx === idx
                        ? "border-[#58111A] ring-2 ring-[#58111A]/20 shadow-md scale-102"
                        : "border-stone-200 opacity-70 hover:opacity-100 hover:border-stone-400"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      className="object-cover object-center"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ================= RIGHT COLUMN: PRODUCT INFO & ORDERING ================= */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header / Titles */}
            <div className="border-b border-stone-200 pb-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs uppercase font-bold tracking-widest text-[#58111A] bg-[#58111A]/10 px-2.5 py-0.5 rounded-full">
                  {product.category}
                </span>
                {product.code && (
                  <span className="text-xs font-mono font-medium text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-full">
                    SKU: {product.code}
                  </span>
                )}
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 tracking-tight leading-snug">
                {product.name}
              </h1>

              {/* Rating & Social Proof */}
              <div className="flex items-center space-x-3 mt-3">
                <div className="flex items-center text-amber-500 space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-stone-800">4.9</span>
                <span className="text-xs text-stone-400">·</span>
                <span className="text-xs text-stone-500">128 Verified Surat Handloom Buyers</span>
              </div>

              {/* Pricing Box */}
              <div className="mt-4 flex items-baseline space-x-3 flex-wrap">
                <span className="text-3xl sm:text-4xl font-bold text-[#58111A]">
                  {formattedPrice}
                </span>

                {formattedOriginalPrice && (
                  <span className="text-base sm:text-lg text-stone-400 line-through">
                    {formattedOriginalPrice}
                  </span>
                )}

                {discountPercent && (
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-sm">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-stone-500 font-medium">
                Inclusive of all taxes (GST Included)
              </p>
            </div>

            {/* Interactive Colorways Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-800">
                    Selected Color:{" "}
                    <span className="text-[#58111A] font-bold">{selectedColor || "Standard"}</span>
                  </span>
                  <span className="text-stone-400 text-[11px]">
                    {product.colors.length} shades available
                  </span>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  {product.colors.map((c, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c.name);
                        setSelectedImageIdx(c.imageIndex);
                      }}
                      className={`group flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                        selectedColor === c.name
                          ? "border-[#58111A] bg-[#58111A]/5 text-[#58111A] ring-2 ring-[#58111A]/20 font-bold"
                          : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-2xs"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Size Selector (Salwar Suits / Stitched Sets) */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-800">
                    Size:{" "}
                    <span className="text-[#58111A] font-bold">{selectedSize}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSizeChartOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#58111A] hover:underline cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Chart</span>
                  </button>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-3.5 py-2 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                        selectedSize === size
                          ? "bg-stone-900 text-white border-stone-900 shadow-xs"
                          : "bg-white text-stone-800 border-stone-300 hover:border-[#58111A]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PRIMARY CONVERSION CTAs: Add to Cart, Buy Now & WhatsApp */}
            <div className="space-y-3 pt-2">
              {(() => {
                const colorObj =
                  (selectedColor ? product.colors?.find((c) => c.name === selectedColor) : undefined) ||
                  product.colors?.[0];
                const variantStock = product.inStock === false ? 0 : (colorObj?.stock ?? 10);
                const inStock = variantStock > 0;

                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-semibold ${
                          inStock ? "text-emerald-700" : "text-red-600"
                        }`}
                      >
                        {inStock
                          ? variantStock <= 3
                            ? `Only ${variantStock} left in this shade`
                            : "In Stock • Ready to Dispatch"
                          : "Out of Stock in selected shade"}
                      </span>
                      <div className="flex items-center border border-stone-300 rounded-full bg-white">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="p-1.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-stone-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(variantStock, q + 1))}
                          className="p-1.5 text-stone-600 hover:text-stone-900 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={() => addToCart(product, selectedColor, quantity, selectedSize)}
                        className="w-full flex items-center justify-center space-x-2 py-3.5 px-5 rounded-xl bg-white hover:bg-stone-50 disabled:bg-stone-100 text-[#58111A] disabled:text-stone-400 border border-[#58111A]/35 disabled:border-stone-200 font-semibold text-sm transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={() => buyNow(product, selectedColor, quantity, selectedSize)}
                        className="w-full flex items-center justify-center space-x-2 py-3.5 px-5 rounded-xl bg-[#58111A] hover:bg-[#430D14] disabled:bg-stone-300 text-white font-bold text-sm shadow-md transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Buy Now</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              <a
                href={currentWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick({
                    button_location: "product_page_main_cta",
                    product_name: product.name,
                    product_id: product.id,
                    category: product.category,
                    price: product.price,
                  })
                }
                className="w-full flex items-center justify-center space-x-2 py-4 px-6 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-base shadow-lg shadow-[#25D366]/25 hover:shadow-xl hover:shadow-[#25D366]/35 transition-all duration-300 transform active:scale-98 cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
                <span>Enquire & Order on WhatsApp</span>
              </a>

              {/* Reassurance text */}
              <p className="text-center text-[11px] text-stone-500">
                ⚡ Direct chat with Surat weaver team · Real time response · Custom blouse stitching available
              </p>
            </div>

            {/* 4 Pillars Trust Grid */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-stone-200">
              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white border border-stone-200/80">
                <Truck className="w-4 h-4 text-[#58111A] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h5 className="font-bold text-stone-900">Pan-India Express Delivery</h5>
                  <p className="text-stone-500 text-[11px] mt-0.5">Dispatched within 24-48 hrs</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white border border-stone-200/80">
                <ShieldCheck className="w-4 h-4 text-[#58111A] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h5 className="font-bold text-stone-900">100% Pure Silk Assurance</h5>
                  <p className="text-stone-500 text-[11px] mt-0.5">Certified master handloom</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white border border-stone-200/80">
                <RotateCcw className="w-4 h-4 text-[#58111A] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h5 className="font-bold text-stone-900">3-Day Easy Returns</h5>
                  <p className="text-stone-500 text-[11px] mt-0.5">Damaged or wrong item cover</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white border border-stone-200/80">
                <Sparkles className="w-4 h-4 text-[#58111A] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <h5 className="font-bold text-stone-900">Direct Surat Price</h5>
                  <p className="text-stone-500 text-[11px] mt-0.5">Zero middlemen commission</p>
                </div>
              </div>
            </div>

            {/* Product Specifications & Story Tabs */}
            <div className="pt-4 border-t border-stone-200">
              <div className="flex items-center space-x-2 border-b border-stone-200">
                <button
                  type="button"
                  onClick={() => setActiveTab("specs")}
                  className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    activeTab === "specs"
                      ? "text-[#58111A] border-b-2 border-[#58111A]"
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                >
                  Specifications
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("story")}
                  className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    activeTab === "story"
                      ? "text-[#58111A] border-b-2 border-[#58111A]"
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                >
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("care")}
                  className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    activeTab === "care"
                      ? "text-[#58111A] border-b-2 border-[#58111A]"
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                >
                  Care & Wash
                </button>
              </div>

              <div className="pt-4 text-xs text-stone-700 leading-relaxed">
                {activeTab === "specs" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-3 py-1.5 border-b border-stone-100">
                      <span className="font-semibold text-stone-500">Fabric</span>
                      <span className="col-span-2 text-stone-900 font-medium">
                        {product.fabric || "Premium Handloom Silk"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 border-b border-stone-100">
                      <span className="font-semibold text-stone-500">Weave & Work</span>
                      <span className="col-span-2 text-stone-900 font-medium">
                        {product.work || "Intricate Zari Handloom Weaving"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 border-b border-stone-100">
                      <span className="font-semibold text-stone-500">
                        {product.category.toLowerCase().includes("lehenga")
                          ? "Flair & Sizing"
                          : product.category.toLowerCase().includes("suit")
                          ? "Inclusions"
                          : "Length"}
                      </span>
                      <span className="col-span-2 text-stone-900 font-medium">
                        {product.sareeLength || "5.5 Meters Standard"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5 border-b border-stone-100">
                      <span className="font-semibold text-stone-500">
                        {product.category.toLowerCase().includes("suit") ? "Available Sizes" : "Blouse Piece"}
                      </span>
                      <span className="col-span-2 text-stone-900 font-medium">
                        {product.blouseDetails || "0.8m Matching Unstitched Blouse Piece Included"}
                      </span>
                    </div>
                    {product.weight && (
                      <div className="grid grid-cols-3 py-1.5 border-b border-stone-100">
                        <span className="font-semibold text-stone-500">Weight</span>
                        <span className="col-span-2 text-stone-900 font-medium">
                          {product.weight}
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-3 py-1.5 border-b border-stone-100">
                      <span className="font-semibold text-stone-500">Occasion</span>
                      <span className="col-span-2 text-stone-900 font-medium">
                        Festivals, Weddings, Ceremonies, Reception & Party Wear
                      </span>
                    </div>
                    <div className="grid grid-cols-3 py-1.5">
                      <span className="font-semibold text-stone-500">Origin</span>
                      <span className="col-span-2 text-stone-900 font-medium">
                        Surat, Gujarat, India ({brand.name} Weaving Atelier)
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === "story" && (
                  <div className="space-y-3">
                    <p>{product.description}</p>
                    <p className="text-stone-600">
                      This masterwork saree is woven with traditional precision, combining timeless Indian heritage motifs with fluid modern elegance. Drapes gracefully with rich fall, making it a proud heirloom to cherish.
                    </p>
                  </div>
                )}

                {activeTab === "care" && (
                  <div className="space-y-2">
                    <p className="font-bold text-stone-900">How to Care for Your Handcrafted Saree:</p>
                    <ul className="list-disc pl-4 space-y-1 text-stone-600">
                      <li>Dry clean only for the first few washes to preserve zari brilliance and fabric luster.</li>
                      <li>Store in a clean, breathable cotton or muslin bag.</li>
                      <li>Avoid spraying perfumes, deodorants, or direct liquids onto the zari border.</li>
                      <li>Iron on low-medium reverse heat with a protective cloth layer.</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ================= RELATED / RECOMMENDED SAREES ================= */}
        {relatedProducts && relatedProducts.length > 0 && (
          <section className="mt-16 sm:mt-24 pt-12 border-t border-stone-200">
            <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                You May Also Like
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-stone-500">
                Explore hand-selected sarees that beautifully match this style.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ================= VASTRAANG-STYLE FULLSCREEN ZOOM VIEWER (UP TO 500%) ================= */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-between select-none touch-none animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Bar: Zoom Controls (Left) & Close Button (Right) */}
          <div className="w-full flex items-center justify-between px-4 pt-4 pb-2 z-30 pointer-events-none">
            <div
              className="flex items-center gap-1 bg-white/95 backdrop-blur-md rounded-full px-2 py-1 border border-stone-200 shadow-sm pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setZoomSmooth(zoomRef.current - 0.5, true)}
                disabled={lightboxZoom <= 1}
                aria-label="Zoom out"
                className="w-8 h-8 rounded-full hover:bg-stone-100 disabled:opacity-35 text-stone-700 flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-stone-800 min-w-[44px] text-center">
                {Math.round(lightboxZoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomSmooth(zoomRef.current + 0.5, true)}
                disabled={lightboxZoom >= 5}
                aria-label="Zoom in"
                className="w-8 h-8 rounded-full hover:bg-stone-100 disabled:opacity-35 text-stone-700 flex items-center justify-center transition cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              {lightboxZoom > 1 && (
                <button
                  type="button"
                  onClick={() => setZoomSmooth(1, true)}
                  aria-label="Reset zoom"
                  className="ml-0.5 px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-[11px] font-semibold text-stone-700 transition cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close Lightbox"
              className="w-10 h-10 rounded-full bg-white border border-stone-200 shadow-sm hover:bg-stone-50 text-stone-800 flex items-center justify-center transition cursor-pointer pointer-events-auto"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Full-Bleed Smooth Pinch & Pan Canvas */}
          <div
            ref={lightboxBoxRef}
            className={`relative w-full flex-1 overflow-hidden flex items-center justify-center ${
              lightboxZoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
            }`}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => {
              e.preventDefault();
              const rect = e.currentTarget.getBoundingClientRect();
              const ax = e.clientX - (rect.left + rect.width / 2);
              const ay = e.clientY - (rect.top + rect.height / 2);
              const factor = e.deltaY < 0 ? 1.18 : 0.85;
              setZoomSmooth(zoomRef.current * factor, false, ax, ay);
            }}
            onDoubleClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ax = e.clientX - (rect.left + rect.width / 2);
              const ay = e.clientY - (rect.top + rect.height / 2);
              setZoomSmooth(zoomRef.current > 1 ? 1 : 2.5, true, ax, ay);
            }}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                panStartRef.current = null;
                swipeStartXRef.current = null;
                const t0 = e.touches[0];
                const t1 = e.touches[1];
                const rect = e.currentTarget.getBoundingClientRect();
                const midX = (t0.clientX + t1.clientX) / 2 - (rect.left + rect.width / 2);
                const midY = (t0.clientY + t1.clientY) / 2 - (rect.top + rect.height / 2);
                pinchStartRef.current = {
                  dist: Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY),
                  zoom: zoomRef.current,
                  panX: panRef.current.x,
                  panY: panRef.current.y,
                  midX,
                  midY,
                };
              } else if (e.touches.length === 1) {
                const now = Date.now();
                const t = e.touches[0];
                if (now - lastTapRef.current < 260) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ax = t.clientX - (rect.left + rect.width / 2);
                  const ay = t.clientY - (rect.top + rect.height / 2);
                  setZoomSmooth(zoomRef.current > 1 ? 1 : 2.5, true, ax, ay);
                  lastTapRef.current = 0;
                  return;
                }
                lastTapRef.current = now;

                if (zoomRef.current > 1) {
                  panStartRef.current = {
                    x: t.clientX,
                    y: t.clientY,
                    panX: panRef.current.x,
                    panY: panRef.current.y,
                  };
                } else {
                  swipeStartXRef.current = t.clientX;
                }
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchStartRef.current) {
                const t0 = e.touches[0];
                const t1 = e.touches[1];
                const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
                const start = pinchStartRef.current;
                const nextZoom = Math.max(1, Math.min(5, start.zoom * (dist / Math.max(1, start.dist))));
                const ratio = nextZoom / start.zoom;
                const rect = e.currentTarget.getBoundingClientRect();
                const curMidX = (t0.clientX + t1.clientX) / 2 - (rect.left + rect.width / 2);
                const curMidY = (t0.clientY + t1.clientY) / 2 - (rect.top + rect.height / 2);
                const rawPanX = curMidX - (start.midX - start.panX) * ratio;
                const rawPanY = curMidY - (start.midY - start.panY) * ratio;

                zoomRef.current = nextZoom;
                panRef.current = clampPan(rawPanX, rawPanY, nextZoom);
                if (rafRef.current) cancelAnimationFrame(rafRef.current);
                rafRef.current = requestAnimationFrame(() => applyTransform(false));
              } else if (e.touches.length === 1 && zoomRef.current > 1 && panStartRef.current) {
                const t = e.touches[0];
                panRef.current = clampPan(
                  panStartRef.current.panX + (t.clientX - panStartRef.current.x),
                  panStartRef.current.panY + (t.clientY - panStartRef.current.y),
                  zoomRef.current
                );
                if (rafRef.current) cancelAnimationFrame(rafRef.current);
                rafRef.current = requestAnimationFrame(() => applyTransform(false));
              }
            }}
            onTouchEnd={(e) => {
              if (pinchStartRef.current && e.touches.length < 2) {
                pinchStartRef.current = null;
                setLightboxZoom(Math.round(zoomRef.current * 100) / 100);
                if (zoomRef.current <= 1.03) {
                  setZoomSmooth(1, true);
                }
              }
              if (e.touches.length === 0) {
                if (zoomRef.current === 1 && swipeStartXRef.current !== null && e.changedTouches[0]) {
                  const dx = swipeStartXRef.current - e.changedTouches[0].clientX;
                  if (Math.abs(dx) > 45) {
                    if (dx > 0) goToNextImage();
                    else goToPrevImage();
                  }
                }
                panStartRef.current = null;
                swipeStartXRef.current = null;
              }
            }}
            onPointerDown={(e) => {
              if (e.pointerType === "mouse" && zoomRef.current > 1) {
                panStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  panX: panRef.current.x,
                  panY: panRef.current.y,
                };
              }
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" && zoomRef.current > 1 && panStartRef.current) {
                panRef.current = clampPan(
                  panStartRef.current.panX + (e.clientX - panStartRef.current.x),
                  panStartRef.current.panY + (e.clientY - panStartRef.current.y),
                  zoomRef.current
                );
                if (rafRef.current) cancelAnimationFrame(rafRef.current);
                rafRef.current = requestAnimationFrame(() => applyTransform(false));
              }
            }}
            onPointerUp={() => {
              panStartRef.current = null;
            }}
            onPointerCancel={() => {
              panStartRef.current = null;
            }}
          >
            <div
              ref={lightboxImgRef}
              className="relative w-full h-full max-w-4xl max-h-[82vh] will-change-transform"
            >
              <Image
                key={activeImage}
                src={activeImage}
                alt={product.name}
                fill
                priority
                sizes="100vw"
                className="object-contain pointer-events-none select-none"
              />
            </div>
          </div>

          {/* Bottom Vastraang-style Navigation Pill */}
          <div
            className="w-full flex items-center justify-center pb-5 pt-2 z-30 pointer-events-none"
          >
            <div
              className="flex items-center gap-4 bg-white border border-stone-200 shadow-md rounded-full px-4 py-2 pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {product.images && product.images.length > 1 && (
                <button
                  type="button"
                  onClick={goToPrevImage}
                  aria-label="Previous image"
                  className="p-1 text-stone-700 hover:text-[#58111A] transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <span className="text-xs font-semibold text-stone-800 tracking-wide">
                {selectedImageIdx + 1} / {product.images.length}
              </span>
              {product.images && product.images.length > 1 && (
                <button
                  type="button"
                  onClick={goToNextImage}
                  aria-label="Next image"
                  className="p-1 text-stone-700 hover:text-[#58111A] transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= STICKY MOBILE BOTTOM ACTION BAR ================= */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-3 py-2.5 shadow-lg flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2 min-w-0">
          <div className="relative w-9 h-11 rounded overflow-hidden shrink-0 bg-stone-100 border border-stone-200">
            <Image src={activeImage} alt={product.name} fill className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#58111A] leading-tight">{formattedPrice}</p>
            <p className="text-[10px] text-stone-500 truncate max-w-[90px]">{product.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => addToCart(product, selectedColor, quantity, selectedSize)}
            className="flex items-center space-x-1 px-3 py-2.5 rounded-lg bg-white text-[#58111A] border border-[#58111A]/35 font-semibold text-xs active:scale-95 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={() => buyNow(product, selectedColor, quantity, selectedSize)}
            className="flex items-center space-x-1 px-3.5 py-2.5 rounded-lg bg-[#58111A] text-white font-bold text-xs shadow-sm active:scale-95 transition"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>

      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
      />

      {/* 5. Footer */}
      <Footer />
    </div>
  );
}

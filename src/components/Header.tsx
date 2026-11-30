"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Menu, X, ArrowRight, MessageCircle, User, ShoppingBag } from "lucide-react";
import { PRODUCTS_DATA, SareeProduct } from "@/data/products";
import { getGeneralWhatsAppUrl } from "@/lib/whatsapp";
import { trackWhatsAppClick } from "@/lib/gtm";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

interface HeaderProps {
  onSelectProduct?: (product: SareeProduct) => void;
}

const POPULAR_SEARCHES = [
  "Kanjivaram Silk",
  "Banarasi Brocade",
  "Bridal Lehenga",
  "Organza Saree",
  "Bandhani",
];

export default function Header({ onSelectProduct }: HeaderProps) {
  const { user, openLoginModal } = useAuth();
  const { totalCount, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [allProducts, setAllProducts] = useState<SareeProduct[]>(PRODUCTS_DATA);
  const [searchResults, setSearchResults] = useState<SareeProduct[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const hasFetchedProductsRef = useRef(false);

  // Close desktop search overlay on Escape key
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setSearchQuery("");
        setIsSearchFocused(false);
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  // Auto-focus desktop search input when overlay opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => {
        desktopSearchInputRef.current?.focus();
        searchInputRef.current?.focus();
      }, 80);
    }
  }, [searchOpen]);

  // Lazy-fetch live products from DB only when user opens/focuses search
  useEffect(() => {
    if ((!searchOpen && !isSearchFocused) || hasFetchedProductsRef.current) return;
    hasFetchedProductsRef.current = true;
    let active = true;
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: SareeProduct[] } | null) => {
        if (active && data?.products && data.products.length > 0) {
          setAllProducts(data.products);
        }
      })
      .catch(() => {
        hasFetchedProductsRef.current = false;
      });
    return () => {
      active = false;
    };
  }, [searchOpen, isSearchFocused]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
    } else {
      const q = searchQuery.toLowerCase();
      const filtered = allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.fabric && p.fabric.toLowerCase().includes(q)) ||
          (p.code && p.code.toLowerCase().includes(q))
      );
      setSearchResults(filtered);
    }
  }, [searchQuery, allProducts]);


// Concise navigation links tailored to fit cleanly without overlapping
  const navLinks = [
    { label: "Home", href: "/" },
    { label: "All Sarees", href: "/collections" },
    { label: "Silk Sarees", href: "/collections?category=Silk%20Saree" },
    { label: "Salwar Suits", href: "/collections?category=Salwar%20Suit" },
    { label: "Space Silk", href: "/collections?category=Space%20Silk" },
    { label: "Bandhani", href: "/collections?category=Bandhani%20Silk" },
    { label: "Party Wear", href: "/collections?category=Party%20Wear" },
    { label: "Best Sellers", href: "/#bestsellers" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-2xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 lg:gap-3 xl:gap-6 min-h-[84px] lg:min-h-[94px] py-1.5 lg:py-2">
            {/* Mobile Left Side: Hamburger + Search Icon */}
            <div className="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-2 text-stone-800 hover:text-[#58111A] focus:outline-none"
                aria-label="Open mobile menu"
              >
                <Menu className="w-6 h-6" />
              </button>
              {/* Mobile Search Icon — left of logo */}
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-stone-800 hover:text-[#58111A]"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Brand Logo - Vastrang style (Golden Emblem on top + Brand name below) */}
            <div className="lg:static absolute left-1/2 -translate-x-1/2 lg:translate-x-0 flex items-center justify-center z-10 shrink-0">
              <Link href="/" className="flex flex-col items-center justify-center group py-0.5 shrink-0">
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 lg:w-11.5 lg:h-11.5 transition-transform group-hover:scale-105 duration-200">
                  <Image
                    src="/images/da66b080-7b45-45d1-bba8-14e0583018dc.png"
                    alt="SilkMode Fashion Surat - Handcrafted Sarees & Ethnic Wear Logo"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
                <span className="font-serif-luxury text-[15.5px] sm:text-[16.5px] lg:text-[16px] font-extrabold tracking-[0.22em] text-[#1F1E1D] uppercase leading-none mt-1.5 group-hover:text-[#58111A] transition-colors text-center whitespace-nowrap">
                  SILK MODE
                </span>
                <span className="text-[10px] sm:text-[10.5px] lg:text-[10.5px] tracking-[0.38em] text-[#554E46] uppercase font-bold leading-none mt-1 text-center whitespace-nowrap">
                  FASHION
                </span>
              </Link>
            </div>

            {/* Desktop Navigation Links (Cleanly spaced without overlap) */}
            <nav className="hidden lg:flex items-center gap-x-2.5 xl:gap-x-4 2xl:gap-x-5.5 shrink min-w-0">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-[12.5px] xl:text-[13.5px] font-medium tracking-normal text-stone-800 hover:text-[#58111A] relative py-1 transition-colors whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Actions: Search Icon + Account + Cart + Enquire */}
            <div className="flex items-center space-x-1.5 xl:space-x-2 shrink-0">
              {/* Desktop Search Icon Button */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden lg:flex items-center gap-1.5 text-stone-600 hover:text-[#58111A] border border-stone-200 hover:border-[#58111A] rounded-full px-3 py-1.5 text-xs font-medium transition-colors bg-[#F6F5F2] hover:bg-white"
                aria-label="Search"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="text-stone-400">Search sarees…</span>
              </button>

              {/* Account / Sign In Button */}
              {user ? (
                <Link
                  href="/account"
                  className="inline-flex items-center space-x-1.5 border border-stone-200 hover:border-[#58111A] text-stone-800 hover:text-[#58111A] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs font-medium transition shrink-0"
                  aria-label="My Account"
                >
                  <User className="w-4 h-4 text-[#58111A]" />
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {user.name?.split(" ")[0] || "Account"}
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="inline-flex items-center space-x-1.5 border border-stone-200 hover:border-[#58111A] text-stone-800 hover:text-[#58111A] px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs font-medium transition shrink-0 cursor-pointer"
                  aria-label="Sign In"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
              )}

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={openCart}
                className="relative p-2 text-stone-800 hover:text-[#58111A] transition cursor-pointer"
                aria-label="Open shopping bag"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#58111A] text-white text-[10px] font-bold flex items-center justify-center">
                    {totalCount}
                  </span>
                )}
              </button>

              {/* Header WhatsApp Quick Link */}
              <a
                href={getGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick({ button_location: "header_desktop" })}
                className="hidden sm:inline-flex items-center space-x-1.5 bg-[#58111A] hover:bg-[#460D1B] text-white px-3.5 lg:px-4 py-2 rounded-full text-xs font-medium tracking-wide transition shadow-2xs shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                <span className="hidden xl:inline">Enquire</span>
                <span className="xl:hidden">Chat</span>
              </a>
            </div>
          </div>

          {/* Mobile Search Input Drawer (below header bar) */}
          {searchOpen && (
            <div className="lg:hidden pb-4 pt-1">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sarees, silk, lehenga..."
                  className="w-full bg-[#F6F5F2] text-stone-900 placeholder-stone-400 text-sm pl-10 pr-10 py-2.5 rounded-full border border-stone-200 focus:outline-none focus:border-[#58111A] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                  className="absolute right-3.5 p-1 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile Quick Tags when empty */}
              {searchQuery.trim() === "" && (
                <div className="mt-2.5 px-1">
                  <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-1.5">Popular:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_SEARCHES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSearchQuery(item)}
                        className="px-2.5 py-1 text-xs bg-stone-100 hover:bg-[#58111A] hover:text-white text-stone-700 rounded-full transition"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Mobile Search Results */}
              {searchQuery.trim() !== "" && (
                <div className="mt-2 bg-white border border-stone-200/90 rounded-xl shadow-lg max-h-72 overflow-y-auto">
                  <div className="p-2 bg-stone-50 border-b border-stone-100 flex items-center justify-between text-xs font-semibold text-stone-600">
                    <span>Found ({searchResults.length})</span>
                    <Link
                      href={`/collections?q=${encodeURIComponent(searchQuery)}`}
                      onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                      className="text-[#58111A] hover:underline text-[11px]"
                    >
                      View in Shop →
                    </Link>
                  </div>
                  {searchResults.length > 0 ? (
                    searchResults.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={() => { onSelectProduct?.(product); setSearchOpen(false); setSearchQuery(""); }}
                        className="flex items-center p-3 border-b border-stone-100 hover:bg-stone-50 space-x-3 cursor-pointer"
                      >
                        <div className="relative w-12 h-14 rounded overflow-hidden flex-shrink-0 bg-stone-100">
                          <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-stone-900 truncate">{product.name}</p>
                          <p className="text-xs text-stone-500">{product.category}</p>
                          <p className="text-xs font-bold text-[#58111A] mt-0.5">₹{product.price.toLocaleString("en-IN")}</p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="p-4 text-center">
                      <p className="text-xs text-stone-500">No sarees found for &quot;{searchQuery}&quot;</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Desktop Search Overlay — full-width, slides down from top */}
      {searchOpen && (
        <div className="hidden lg:block fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
          />
          {/* Search Panel */}
          <div className="relative bg-white shadow-2xl border-b border-stone-200 px-6 py-6 max-w-3xl mx-auto mt-24 rounded-2xl">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-stone-400 shrink-0" />
              <input
                ref={desktopSearchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sarees, silks, lehenga…"
                className="flex-1 text-base text-stone-900 placeholder:text-stone-400 bg-transparent outline-none"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Popular searches */}
            {searchQuery.trim() === "" && (
              <div className="mt-5">
                <p className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-2.5">Popular Searches</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSearchQuery(item)}
                      className="px-3 py-1.5 text-xs bg-stone-100 hover:bg-[#58111A] hover:text-white text-stone-700 rounded-full transition cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Live Results */}
            {searchQuery.trim() !== "" && (
              <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-stone-100">
                <div className="pb-2 flex items-center justify-between text-xs font-semibold text-stone-500">
                  <span>{searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for &ldquo;{searchQuery}&rdquo;</span>
                  <Link
                    href={`/collections?q=${encodeURIComponent(searchQuery)}`}
                    onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                    className="text-[#58111A] hover:underline"
                  >
                    View all in Shop →
                  </Link>
                </div>
                {searchResults.length > 0 ? (
                  searchResults.slice(0, 6).map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={() => { onSelectProduct?.(product); setSearchOpen(false); setSearchQuery(""); }}
                      className="flex items-center py-3 gap-3 hover:bg-stone-50 rounded-lg px-2 group transition cursor-pointer"
                    >
                      <div className="relative w-12 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-stone-100">
                        <Image src={product.images[0]} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-200" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-stone-900 truncate group-hover:text-[#58111A] transition-colors">{product.name}</p>
                        <p className="text-xs text-stone-500">{product.category}</p>
                        <p className="text-sm font-bold text-[#58111A] mt-0.5">₹{product.price.toLocaleString("en-IN")}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-[#58111A] group-hover:translate-x-0.5 transition shrink-0" />
                    </Link>
                  ))
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-sm text-stone-500">No sarees found for &quot;{searchQuery}&quot;</p>
                    <p className="text-xs text-stone-400 mt-1">Try &quot;Silk&quot;, &quot;Banarasi&quot;, or &quot;Lehenga&quot;</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="fixed inset-y-0 left-0 w-4/5 max-w-sm bg-white border-r border-stone-200 shadow-2xl p-6 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-stone-200">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center space-x-3 group">
                  <div className="relative w-10 h-10 shrink-0">
                    <Image
                      src="/images/da66b080-7b45-45d1-bba8-14e0583018dc.png"
                      alt="Silk Mode Fashion"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-serif-luxury text-base font-bold tracking-[0.22em] text-[#1F1E1D] uppercase leading-tight group-hover:text-[#58111A] transition-colors">
                      SILK MODE
                    </span>
                    <span className="text-[10px] tracking-[0.35em] text-[#6A635B] uppercase font-semibold leading-tight mt-0.5">
                      FASHION
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-stone-700 hover:text-stone-900"
                  aria-label="Close menu"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="mt-6 space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between text-base font-medium text-stone-800 hover:text-[#58111A] py-2 border-b border-stone-100"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-stone-400" />
                  </Link>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-stone-200 space-y-2">
              <a
                href={getGeneralWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick({ button_location: "header_mobile_menu" })}
                className="w-full flex items-center justify-center space-x-2 bg-[#25D366] text-white py-3 rounded-xl font-semibold shadow hover:bg-[#20BE5C] transition"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Enquire on WhatsApp</span>
              </a>
              <p className="text-center text-xs text-stone-400">Direct Support: +91 7359345438</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

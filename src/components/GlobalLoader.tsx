"use client";

import { brand } from "@/config/brand";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

export function setGlobalLoader(active: boolean) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sm:global-loader", { detail: active }));
  }
}

function GlobalLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopLoader = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setVisible(false);
  };

  const startLoader = () => {
    setVisible(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    // Safety fallback so loader never gets stuck if navigation is aborted
    timeoutRef.current = setTimeout(() => {
      setVisible(false);
    }, 8000);
  };

  // Hide loader whenever route/query finishes changing
  useEffect(() => {
    stopLoader();
  }, [pathname, searchParams]);

  // Listen to internal link clicks (Logo, Product Cards, Navbar, Collections, etc.)
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:") || rawHref.startsWith("http")) {
        return;
      }

      const currentUrl = window.location.pathname + window.location.search;
      const targetUrl = new URL(anchor.href, window.location.origin);
      const nextUrl = targetUrl.pathname + targetUrl.search;

      // Skip if clicking the exact same page/hash link
      if (nextUrl === currentUrl) return;

      startLoader();
    };

    const handleCustom = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (custom.detail) {
        startLoader();
      } else {
        stopLoader();
      }
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("sm:global-loader", handleCustom);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("sm:global-loader", handleCustom);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {/* Top Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-[#E8DEC8]/60 overflow-hidden">
        <div className="h-full w-1/2 bg-gradient-to-r from-[#58111A] via-[#D4AF37] to-[#58111A] animate-[pulse_0.9s_ease-in-out_infinite] translate-x-1/2" />
      </div>

      {/* Subtle Center Loader */}
      <div className="fixed inset-0 bg-black/15 backdrop-blur-[1px] flex items-center justify-center">
        <div className="bg-white border border-[#E8DEC8] shadow-xl rounded-2xl px-5 py-3.5 flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-[#58111A]" />
          <span className="text-xs font-semibold tracking-wide text-stone-800">
            Loading {brand.shortName}...
          </span>
        </div>
      </div>
    </div>
  );
}

export default function GlobalLoader() {
  return (
    <Suspense fallback={null}>
      <GlobalLoaderInner />
    </Suspense>
  );
}

"use client";

import React from "react";
import Image from "next/image";
import { X, Ruler } from "lucide-react";

export const STANDARD_SALWAR_SIZE_CHART_URL =
  "https://pub-e469e267b4b049eda6d26e83f2ebe5a7.r2.dev/charts/salwar-suit-size-chart.jpg";

interface SizeChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  chartUrl?: string;
}

export default function SizeChartModal({
  isOpen,
  onClose,
  chartUrl = STANDARD_SALWAR_SIZE_CHART_URL,
}: SizeChartModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#E8DEC8]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-100 bg-[#FDFBF7]">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#58111A]" />
            <h3 className="font-serif-luxury text-lg font-bold text-stone-900">
              Salwar Suit Measurement Chart
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-stone-100 text-stone-600 hover:text-stone-900 cursor-pointer"
            aria-label="Close size chart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 sm:p-5 bg-white max-h-[80vh] overflow-y-auto">
          <div className="relative w-full aspect-square sm:aspect-[4/3] rounded-xl overflow-hidden bg-stone-50">
            <Image
              src={chartUrl}
              alt="Salwar Suit Kurta, Bottom and Dupatta Measurement Chart"
              fill
              className="object-contain"
            />
          </div>
          <p className="text-[11px] text-stone-500 text-center mt-2">
            All measurements are garment measurements in inches. Choose a size 2 inches larger than your body measurement for a comfortable fit.
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

interface ImageGalleryProps {
  images: string[];
  productName: string;
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const displayImages = images.length > 0 ? images : ['/images/placeholder.jpg'];
  const currentImage = displayImages[selectedIndex] || displayImages[0];

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : displayImages.length - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < displayImages.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-4">
      {/* Thumbnails (Desktop: vertical on left, Mobile: horizontal below) */}
      {displayImages.length > 1 && (
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto no-scrollbar shrink-0 max-h-[480px]">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 bg-sugam-bg ${
                selectedIndex === idx
                  ? 'border-sugam-plum ring-2 ring-sugam-plum/20'
                  : 'border-sugam-border/70 hover:border-sugam-plum/40 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Feature Display */}
      <div className="relative flex-1 aspect-square bg-white rounded-2xl border border-sugam-border/60 overflow-hidden flex items-center justify-center">
        <img
          src={currentImage}
          alt={productName}
          className="w-full h-full object-cover object-center transition-all duration-300"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
            const parent = (e.target as HTMLElement).parentElement;
            if (parent) {
              parent.innerHTML = '<div class="text-sm font-bold text-sugam-muted/50 uppercase tracking-widest">SUGAM Official Photo</div>';
            }
          }}
        />

        {/* Zoom Button */}
        <button
          onClick={() => setZoomOpen(true)}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white text-sugam-plum shadow-xs backdrop-blur-sm transition-colors"
          aria-label="Zoom image"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        {/* Navigation Arrows for multi-photo */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-sugam-plum shadow-md backdrop-blur-sm transition-transform active:scale-95"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-sugam-plum shadow-md backdrop-blur-sm transition-transform active:scale-95"
              aria-label="Next photo"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Counter indicator on mobile */}
        {displayImages.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full backdrop-blur-xs">
            {selectedIndex + 1} / {displayImages.length}
          </div>
        )}
      </div>

      {/* Fullscreen Zoom Modal */}
      {zoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 right-4 text-white p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={currentImage}
            alt={productName}
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
          />
        </div>
      )}
    </div>
  );
}

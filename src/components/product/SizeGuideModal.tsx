'use client';

import React from 'react';
import { SizeGuideTool } from '@/types/nile';
import { Ruler, X } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  sizeGuide: SizeGuideTool | null;
}

export function SizeGuideModal({ isOpen, onClose, sizeGuide }: SizeGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative max-h-[85vh] overflow-y-auto border border-sugam-border shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-sugam-divider mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center">
              <Ruler className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sugam-plum text-base">
                {sizeGuide?.name || 'Size & Fit Guide'}
              </h3>
              {sizeGuide?.description && (
                <p className="text-xs text-sugam-muted">{sizeGuide.description}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-sugam-bg text-sugam-muted hover:text-sugam-text transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content based on contentType */}
        {sizeGuide?.contentType === 'IMAGE' && sizeGuide.content.images?.length ? (
          <div className="space-y-4">
            {sizeGuide.content.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt="Size Guide Chart"
                className="w-full rounded-xl border border-sugam-divider object-contain"
              />
            ))}
          </div>
        ) : sizeGuide?.content?.text ? (
          <div className="prose prose-sm max-w-none text-sugam-text whitespace-pre-line text-xs sm:text-sm font-mono bg-sugam-bg p-4 rounded-xl border border-sugam-divider">
            {sizeGuide.content.text}
          </div>
        ) : (
          <div className="text-center py-8 text-sugam-muted text-sm">
            <p>Standard measurements apply. If between sizes, we recommend sizing up.</p>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-sugam-divider flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sugam-plum text-white text-xs font-bold hover:bg-sugam-plum-dark transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

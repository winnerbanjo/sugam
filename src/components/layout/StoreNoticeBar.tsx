'use client';

import React from 'react';
import { useStore } from '@/context/StoreContext';
import { Megaphone, X } from 'lucide-react';

export function StoreNoticeBar() {
  const { storeNotice } = useStore();
  const [dismissed, setDismissed] = React.useState(false);

  if (!storeNotice || dismissed) return null;

  return (
    <div className="bg-black text-white text-xs py-2 px-4 relative z-40 border-b border-neutral-800">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 mx-auto text-center font-medium tracking-wide">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-neutral-800 text-white shrink-0">
            <Megaphone className="w-3 h-3" />
          </span>
          <span className="line-clamp-1">{storeNotice}</span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-white/70 hover:text-white p-1 rounded-full transition-colors shrink-0"
          aria-label="Dismiss announcement"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

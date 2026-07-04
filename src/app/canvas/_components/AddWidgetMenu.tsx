"use client";

import { useEffect, useRef } from "react";
import { WIDGET_REGISTRY } from "../_registry";
import type { WidgetKind } from "../_types/widget";

interface Props {
  onAdd: (kind: WidgetKind) => void;
  onClose: () => void;
  onOpenCreate: () => void;
}

// Don't show "custom" in the pre-made list — it's created via the Create Widget flow
const EXCLUDE_FROM_MENU: WidgetKind[] = ["custom"];

export default function AddWidgetMenu({ onAdd, onClose, onOpenCreate }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute bottom-16 right-0 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
    >
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-800">Add Widget</p>
        <p className="text-xs text-gray-400">Choose a travel widget to add</p>
      </div>
      <div className="p-2">
        {(Object.entries(WIDGET_REGISTRY) as [WidgetKind, (typeof WIDGET_REGISTRY)[WidgetKind]][])
          .filter(([kind]) => !EXCLUDE_FROM_MENU.includes(kind))
          .map(([kind, entry]) => (
            <button
              key={kind}
              onClick={() => { onAdd(kind); onClose(); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left group"
            >
              <span className="text-xl w-7 text-center">{entry.emoji}</span>
              <div>
                <p className="text-sm font-medium text-gray-800 group-hover:text-indigo-700">
                  {entry.label}
                </p>
                <p className="text-xs text-gray-400">{entry.description}</p>
              </div>
            </button>
          ))}
      </div>
      <div className="px-2 pb-2 border-t border-gray-50">
        <button
          onClick={onOpenCreate}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-50 transition-colors text-left group"
        >
          <span className="text-xl w-7 text-center">✨</span>
          <div>
            <p className="text-sm font-medium text-gray-800 group-hover:text-violet-700">Create custom widget</p>
            <p className="text-xs text-gray-400">Build something unique</p>
          </div>
        </button>
      </div>
    </div>
  );
}

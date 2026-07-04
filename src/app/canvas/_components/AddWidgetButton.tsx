"use client";

import { useState } from "react";
import AddWidgetMenu from "./AddWidgetMenu";
import CreateWidgetModal from "./CreateWidgetModal";
import type { WidgetKind, CustomData } from "../_types/widget";

interface Props {
  onAdd: (kind: WidgetKind) => void;
  onAddCustom?: (data: CustomData) => void;
  members: { id: string; name: string; color: string }[];
}

export default function AddWidgetButton({ onAdd, onAddCustom, members }: Props) {
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="fixed bottom-8 right-8 z-40 flex flex-col items-end gap-2">
      {open && (
        <AddWidgetMenu
          onAdd={onAdd}
          onClose={() => setOpen(false)}
          onOpenCreate={() => { setOpen(false); setCreateOpen(true); }}
        />
      )}
      {createOpen && (
        <CreateWidgetModal
          onClose={() => setCreateOpen(false)}
          onCreate={(data) => {
            onAddCustom?.(data);
            setCreateOpen(false);
          }}
        />
      )}
      <div className="flex gap-2">
        <button
          onClick={() => { setCreateOpen(true); setOpen(false); }}
          className="flex items-center gap-2 px-4 py-3 rounded-2xl shadow-md font-semibold text-sm transition-all duration-150 bg-white border border-gray-200 text-gray-700 hover:border-violet-400 hover:text-violet-600 hover:shadow-violet-100 hover:scale-105"
        >
          <span className="text-base">✨</span>
          Create Widget
        </button>
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl shadow-lg font-semibold text-sm transition-all duration-150 ${
            open
              ? "bg-gray-800 text-white shadow-xl scale-95"
              : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 hover:shadow-indigo-300 hover:scale-105"
          }`}
        >
          <span className={`text-lg transition-transform duration-200 ${open ? "rotate-45" : ""}`}>+</span>
          Add Widget
        </button>
      </div>
    </div>
  );
}

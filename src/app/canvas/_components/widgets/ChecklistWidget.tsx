"use client";

import { useState } from "react";
import type { ChecklistData } from "../../_types/widget";

interface Props {
  data: ChecklistData;
  onDataChange: (data: ChecklistData) => void;
}

export default function ChecklistWidget({ data, onDataChange }: Props) {
  const [newText, setNewText] = useState("");

  const toggle = (id: string) => {
    onDataChange({
      ...data,
      items: data.items.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    });
  };

  const addItem = () => {
    if (!newText.trim()) return;
    onDataChange({
      ...data,
      items: [...data.items, { id: crypto.randomUUID(), text: newText.trim(), done: false }],
    });
    setNewText("");
  };

  const removeItem = (id: string) => {
    onDataChange({ ...data, items: data.items.filter((item) => item.id !== id) });
  };

  const done = data.items.filter((i) => i.done).length;

  return (
    <div className="flex flex-col gap-2">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-1">
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-400 rounded-full transition-all duration-300"
            style={{ width: data.items.length ? `${(done / data.items.length) * 100}%` : "0%" }}
          />
        </div>
        <span className="text-xs text-gray-400 tabular-nums">
          {done}/{data.items.length}
        </span>
      </div>

      {/* Items */}
      <ul className="flex flex-col gap-1 max-h-52 overflow-y-auto pr-1">
        {data.items.map((item) => (
          <li key={item.id} className="flex items-center gap-2 group">
            <button
              onClick={() => toggle(item.id)}
              className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
                item.done
                  ? "bg-emerald-400 border-emerald-400 text-white"
                  : "border-gray-300 hover:border-emerald-400"
              }`}
            >
              {item.done && (
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 10 10">
                  <path d="M1.5 5l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            <span className={`flex-1 text-sm ${item.done ? "line-through text-gray-400" : "text-gray-700"}`}>
              {item.text}
            </span>
            <button
              onClick={() => removeItem(item.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      {/* Add item */}
      <div className="flex gap-1.5 mt-1">
        <input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addItem()}
          placeholder="Add item..."
          className="flex-1 text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 placeholder:text-gray-300"
        />
        <button
          onClick={addItem}
          className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-sm font-medium transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  );
}

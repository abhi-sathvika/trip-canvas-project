"use client";

import { useState } from "react";
import type { ReservationsData } from "../../_types/widget";

interface Props {
  data: ReservationsData;
  onDataChange: (data: ReservationsData) => void;
}

const TYPE_CONFIG = {
  hotel: { emoji: "🏨", label: "Hotel", color: "bg-pink-50 border-pink-200 text-pink-700" },
  flight: { emoji: "✈️", label: "Flight", color: "bg-sky-50 border-sky-200 text-sky-700" },
  car: { emoji: "🚗", label: "Car Rental", color: "bg-orange-50 border-orange-200 text-orange-700" },
  restaurant: { emoji: "🍽️", label: "Restaurant", color: "bg-green-50 border-green-200 text-green-700" },
  other: { emoji: "📌", label: "Other", color: "bg-gray-50 border-gray-200 text-gray-700" },
};

type ReservationType = "hotel" | "flight" | "car" | "restaurant" | "other";

export default function ReservationsWidget({ data, onDataChange }: Props) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<{ type: ReservationType; name: string; confirmation: string; link: string }>({
    type: "hotel",
    name: "",
    confirmation: "",
    link: "",
  });

  const addItem = () => {
    if (!form.name.trim()) return;
    onDataChange({
      ...data,
      items: [
        ...data.items,
        {
          id: crypto.randomUUID(),
          type: form.type,
          name: form.name.trim(),
          confirmation: form.confirmation.trim() || undefined,
          link: form.link.trim() || undefined,
        },
      ],
    });
    setForm({ type: "hotel", name: "", confirmation: "", link: "" });
    setAdding(false);
  };

  const removeItem = (id: string) => {
    onDataChange({ ...data, items: data.items.filter((i) => i.id !== id) });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
        {data.items.map((item) => {
          const config = TYPE_CONFIG[item.type];
          return (
            <div
              key={item.id}
              className={`flex items-center gap-2.5 border rounded-xl px-3 py-2.5 group ${config.color}`}
            >
              <span className="text-lg flex-shrink-0">{config.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <span className="text-xs opacity-60">{config.label}</span>
                </div>
                {item.confirmation && (
                  <p className="text-xs opacity-60 font-mono">#{item.confirmation}</p>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs underline opacity-60 hover:opacity-100"
                  >
                    View booking
                  </a>
                )}
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="opacity-0 group-hover:opacity-100 text-current opacity-30 hover:opacity-70 transition-opacity text-xs"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

      {adding ? (
        <div className="flex flex-col gap-1.5 border border-gray-200 rounded-xl p-2.5 bg-gray-50">
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as ReservationType })}
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-gray-400 bg-white"
          >
            {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.emoji} {cfg.label}</option>
            ))}
          </select>
          <input
            autoFocus
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name (e.g. Marriott Downtown)"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-gray-400"
          />
          <input
            value={form.confirmation}
            onChange={(e) => setForm({ ...form, confirmation: e.target.value })}
            placeholder="Confirmation # (optional)"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-gray-400"
          />
          <input
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
            placeholder="Booking link (optional)"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-gray-400"
          />
          <div className="flex gap-1.5">
            <button
              onClick={addItem}
              className="flex-1 py-1.5 bg-gray-700 hover:bg-gray-800 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Add Reservation
            </button>
            <button
              onClick={() => setAdding(false)}
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg py-1.5 transition-colors"
        >
          + Add Reservation
        </button>
      )}
    </div>
  );
}

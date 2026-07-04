"use client";

import { useState } from "react";
import type { LinksData } from "../../_types/widget";

interface Props {
  data: LinksData;
  onDataChange: (data: LinksData) => void;
}

const TAG_COLORS: Record<string, string> = {
  maps: "bg-blue-100 text-blue-600",
  food: "bg-orange-100 text-orange-600",
  fuel: "bg-yellow-100 text-yellow-600",
  planning: "bg-purple-100 text-purple-600",
  nature: "bg-green-100 text-green-600",
  hotel: "bg-pink-100 text-pink-600",
  activity: "bg-teal-100 text-teal-600",
};

export default function LinksWidget({ data, onDataChange }: Props) {
  const [form, setForm] = useState({ name: "", url: "", tag: "" });
  const [adding, setAdding] = useState(false);

  const addLink = () => {
    if (!form.name.trim() || !form.url.trim()) return;
    let url = form.url.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    onDataChange({
      ...data,
      links: [
        ...data.links,
        { id: crypto.randomUUID(), name: form.name.trim(), url, tag: form.tag.trim() || undefined },
      ],
    });
    setForm({ name: "", url: "", tag: "" });
    setAdding(false);
  };

  const removeLink = (id: string) => {
    onDataChange({ ...data, links: data.links.filter((l) => l.id !== id) });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto pr-1">
        {data.links.map((link) => (
          <div key={link.id} className="flex items-center gap-2 group">
            {/* Favicon */}
            <div className="w-5 h-5 rounded bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img
                src={`https://www.google.com/s2/favicons?domain=${new URL(link.url).hostname}&sz=32`}
                alt=""
                className="w-4 h-4"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-sm text-blue-600 hover:text-blue-800 hover:underline truncate"
            >
              {link.name}
            </a>
            {link.tag && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${TAG_COLORS[link.tag] ?? "bg-gray-100 text-gray-500"}`}>
                {link.tag}
              </span>
            )}
            <button
              onClick={() => removeLink(link.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {adding ? (
        <div className="flex flex-col gap-1.5 border border-blue-100 rounded-xl p-2.5 bg-blue-50/50">
          <input
            autoFocus
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Link name"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-400"
          />
          <input
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="URL (e.g. maps.google.com)"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-400"
          />
          <input
            value={form.tag}
            onChange={(e) => setForm({ ...form, tag: e.target.value })}
            placeholder="Tag (maps, food, hotel...)"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-blue-400"
          />
          <div className="flex gap-1.5">
            <button
              onClick={addLink}
              className="flex-1 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Add Link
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
          className="text-sm text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg py-1.5 transition-colors"
        >
          + Add Link
        </button>
      )}
    </div>
  );
}

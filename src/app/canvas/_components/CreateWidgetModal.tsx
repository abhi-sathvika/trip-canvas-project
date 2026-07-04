"use client";

import { useState, useRef, useEffect } from "react";
import type { CustomData } from "../_types/widget";

interface Props {
  onClose: () => void;
  onCreate: (data: CustomData) => void;
}

const EMOJI_SUGGESTIONS = ["🗺️", "📸", "🍽️", "🎯", "🏖️", "🎒", "🧳", "📝", "💡", "🌟", "🎵", "🏃", "🛍️", "🌅", "⛺"];

export default function CreateWidgetModal({ onClose, onCreate }: Props) {
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("📝");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [customEmoji, setCustomEmoji] = useState("");
  const [fields, setFields] = useState<{ id: string; label: string }[]>([
    { id: crypto.randomUUID(), label: "" },
  ]);
  const [notes, setNotes] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  const addField = () => {
    setFields([...fields, { id: crypto.randomUUID(), label: "" }]);
  };

  const updateField = (id: string, label: string) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, label } : f)));
  };

  const removeField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id));
  };

  const handleCreate = () => {
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      emoji,
      fields: fields
        .filter((f) => f.label.trim())
        .map((f) => ({ id: f.id, label: f.label.trim(), value: "" })),
      notes: notes.trim(),
    });
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdrop}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-800">Create custom widget</h2>
            <p className="text-xs text-gray-400 mt-0.5">Build something unique for your trip</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
          {/* Emoji + Title */}
          <div className="flex gap-3 items-start">
            <div className="relative">
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="w-12 h-12 text-2xl rounded-xl border border-gray-200 hover:border-violet-400 flex items-center justify-center transition-colors"
              >
                {emoji}
              </button>
              {showEmojiPicker && (
                <div className="absolute top-14 left-0 z-10 bg-white rounded-xl shadow-xl border border-gray-100 p-3 w-56">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {EMOJI_SUGGESTIONS.map((e) => (
                      <button
                        key={e}
                        onClick={() => { setEmoji(e); setShowEmojiPicker(false); }}
                        className="w-8 h-8 text-lg rounded-lg hover:bg-violet-50 flex items-center justify-center transition-colors"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5 border-t border-gray-100 pt-2">
                    <input
                      value={customEmoji}
                      onChange={(e) => setCustomEmoji(e.target.value)}
                      placeholder="Paste emoji..."
                      className="flex-1 text-sm border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-violet-400"
                    />
                    <button
                      onClick={() => {
                        if (customEmoji.trim()) { setEmoji(customEmoji.trim()); setShowEmojiPicker(false); setCustomEmoji(""); }
                      }}
                      className="px-2 py-1 text-xs bg-violet-50 hover:bg-violet-100 text-violet-600 rounded-lg"
                    >
                      Use
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex-1">
              <input
                ref={titleRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Widget name..."
                className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-violet-400 font-medium"
              />
            </div>
          </div>

          {/* Custom fields */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Fields</p>
              <button
                onClick={addField}
                className="text-xs text-violet-500 hover:text-violet-700 font-medium"
              >
                + Add field
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {fields.map((field, i) => (
                <div key={field.id} className="flex gap-2 items-center group">
                  <span className="text-xs text-gray-300 w-4 text-right flex-shrink-0">{i + 1}.</span>
                  <input
                    value={field.label}
                    onChange={(e) => updateField(field.id, e.target.value)}
                    placeholder={`Field name (e.g. "Destination")`}
                    className="flex-1 text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-violet-400"
                  />
                  <button
                    onClick={() => removeField(field.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1.5">Each field gets a text input you can fill in on the canvas</p>
          </div>

          {/* Notes */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Notes (optional)</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a description or notes..."
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-violet-400 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!title.trim()}
            className="px-5 py-2 rounded-xl text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Create Widget
          </button>
        </div>
      </div>
    </div>
  );
}

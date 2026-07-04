"use client";

import { useState, useRef, useEffect } from "react";

interface Member {
  id: string;
  name: string;
  color: string;
}

interface Props {
  members: Member[];
  onMembersChange: (members: Member[]) => void;
  onClose: () => void;
}

const MEMBER_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#3b82f6", "#84cc16",
];

const FAKE_LINK = "https://tripcanvas.app/canvas/my-trip-abc123";

export default function ShareModal({ members, onMembersChange, onClose }: Props) {
  const [nameInput, setNameInput] = useState("");
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  const addMember = () => {
    const name = nameInput.trim();
    if (!name) return;
    const color = MEMBER_COLORS[members.length % MEMBER_COLORS.length];
    onMembersChange([...members, { id: crypto.randomUUID(), name, color }]);
    setNameInput("");
    inputRef.current?.focus();
  };

  const removeMember = (id: string) => {
    onMembersChange(members.filter((m) => m.id !== id));
  };

  const copyLink = () => {
    navigator.clipboard.writeText(FAKE_LINK).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
            <h2 className="text-base font-semibold text-gray-800">Share this canvas</h2>
            <p className="text-xs text-gray-400 mt-0.5">Invite people to plan together</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Share link */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Share link</p>
            <div className="flex gap-2">
              <input
                readOnly
                value={FAKE_LINK}
                className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 text-gray-500 outline-none truncate"
              />
              <button
                onClick={copyLink}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  copied
                    ? "bg-emerald-500 text-white"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          {/* Add people */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Add trip members</p>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") addMember(); }}
                placeholder="Name or email..."
                className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-indigo-400"
              />
              <button
                onClick={addMember}
                disabled={!nameInput.trim()}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-50 hover:bg-indigo-100 text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Members list */}
          {members.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Members ({members.length})</p>
              <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 group px-3 py-2 rounded-xl hover:bg-gray-50">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: m.color }}
                    >
                      {m.name[0].toUpperCase()}
                    </span>
                    <span className="flex-1 text-sm text-gray-700">{m.name}</span>
                    <button
                      onClick={() => removeMember(m.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {members.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-2">
              No members yet — add people above to plan together
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-400 text-center">
            Members added here will appear in the budget tracker for expense splitting
          </p>
        </div>
      </div>
    </div>
  );
}

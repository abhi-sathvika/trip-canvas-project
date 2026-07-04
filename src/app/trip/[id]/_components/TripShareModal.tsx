"use client";

import { useState, useRef, useEffect } from "react";
import { createInviteLinkAction } from "@/actions/invites";

interface Props {
  tripId: string;
  tripName: string;
  onClose: () => void;
}

export default function TripShareModal({ tripId, tripName, onClose }: Props) {
  const [link, setLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateLink();
  }, []);

  async function generateLink() {
    setLoading(true);
    try {
      const url = await createInviteLinkAction(tripId);
      setLink(url);
    } catch {
      // silently fail — link stays null
    } finally {
      setLoading(false);
    }
  }

  const copyLink = () => {
    if (!link) return;
    navigator.clipboard.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) onClose();
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdrop}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-800">Share "{tripName}"</h2>
            <p className="text-xs text-gray-400 mt-0.5">Invite people to collaborate in real-time</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Invite link
          </p>
          <div className="flex gap-2">
            <input
              readOnly
              value={loading ? "Generating link…" : (link ?? "Failed to generate link")}
              className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 text-gray-500 outline-none truncate"
            />
            <button
              onClick={copyLink}
              disabled={!link}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                copied
                  ? "bg-emerald-500 text-white"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white"
              }`}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Anyone with this link can join the trip as an editor. The link never expires.
          </p>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-400 text-center">
            Collaborators see all changes in real-time via Supabase Realtime
          </p>
        </div>
      </div>
    </div>
  );
}

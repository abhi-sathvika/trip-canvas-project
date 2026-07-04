"use client";

import { useState } from "react";
import type { ExpenseData, TripMember } from "../../_types/widget";

interface Props {
  data: ExpenseData;
  onDataChange: (data: ExpenseData) => void;
}

const MEMBER_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#3b82f6", "#84cc16",
];

function MemberAvatar({ member, tooltip }: { member: TripMember; tooltip: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <div
        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-default border-2 border-white"
        style={{ backgroundColor: member.color }}
      >
        {member.name[0].toUpperCase()}
      </div>
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-10 bg-gray-800 text-white text-xs rounded-lg px-2.5 py-1.5 whitespace-nowrap shadow-lg pointer-events-none">
          {tooltip}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800" />
        </div>
      )}
    </div>
  );
}

function computeOwed(
  entries: ExpenseData["entries"],
  members: TripMember[]
): Record<string, number> {
  // For each member, compute how much they owe others (net amount)
  // Positive = they owe this amount to the payer
  const owed: Record<string, number> = {};
  members.forEach((m) => { owed[m.id] = 0; });

  for (const entry of entries) {
    const payer = members.find((m) => m.name === entry.paidBy);
    if (!payer) continue; // "Everyone" entries not tracked per-person

    let splitMembers: TripMember[];
    if (entry.splitWith === "everyone") {
      splitMembers = members;
    } else {
      splitMembers = members.filter((m) => (entry.splitWith as string[]).includes(m.id));
    }
    if (splitMembers.length === 0) continue;

    const share = entry.amount / splitMembers.length;
    splitMembers.forEach((m) => {
      if (m.id !== payer.id) {
        // m owes payer `share`
        owed[m.id] = (owed[m.id] ?? 0) + share;
      }
    });
  }

  return owed;
}

export default function ExpenseWidget({ data, onDataChange }: Props) {
  const [form, setForm] = useState({ paidBy: "", amount: "", description: "", splitWith: "everyone" as "everyone" | string });
  const [adding, setAdding] = useState(false);

  const total = data.entries.reduce((sum, e) => sum + e.amount, 0);
  const members = data.members ?? [];
  const owed = members.length > 0 ? computeOwed(data.entries, members) : {};

  const addEntry = () => {
    const amount = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amount)) return;
    onDataChange({
      ...data,
      entries: [
        ...data.entries,
        {
          id: crypto.randomUUID(),
          paidBy: form.paidBy.trim() || "Everyone",
          amount,
          description: form.description.trim(),
          splitWith: "everyone",
        },
      ],
    });
    setForm({ paidBy: "", amount: "", description: "", splitWith: "everyone" });
    setAdding(false);
  };

  const removeEntry = (id: string) => {
    onDataChange({ ...data, entries: data.entries.filter((e) => e.id !== id) });
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Total */}
      <div className="flex items-center justify-between bg-amber-50 rounded-xl px-3 py-2">
        <span className="text-sm font-medium text-amber-700">Total</span>
        <span className="text-lg font-bold text-amber-600">${total.toFixed(2)}</span>
      </div>

      {/* Per-person split row — only when there are members */}
      {members.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap px-1">
          <span className="text-xs text-gray-400 mr-0.5">Owes:</span>
          {members.map((m) => {
            const owedAmt = owed[m.id] ?? 0;
            const label = owedAmt > 0.01
              ? `${m.name} owes $${owedAmt.toFixed(2)}`
              : `${m.name} is settled up`;
            return <MemberAvatar key={m.id} member={m} tooltip={label} />;
          })}
          {members.length === 0 && (
            <span className="text-xs text-gray-300 italic">Add members via Share to track splits</span>
          )}
        </div>
      )}

      {members.length === 0 && (
        <p className="text-xs text-gray-400 bg-amber-50/60 rounded-lg px-2.5 py-1.5 leading-relaxed">
          Add trip members via <span className="font-medium text-amber-600">Share</span> to track who owes what
        </p>
      )}

      {/* Entries */}
      <div className="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1">
        {data.entries.map((entry) => (
          <div key={entry.id} className="flex items-center gap-2 group py-1 border-b border-gray-50">
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 truncate">{entry.description}</p>
              <p className="text-xs text-gray-400">
                paid by <span className="font-medium">{entry.paidBy}</span>
              </p>
            </div>
            <span className="text-sm font-semibold text-gray-700">${entry.amount.toFixed(2)}</span>
            <button
              onClick={() => removeEntry(entry.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs"
            >
              ✕
            </button>
          </div>
        ))}
        {data.entries.length === 0 && (
          <p className="text-xs text-gray-300 italic text-center py-2">No expenses yet</p>
        )}
      </div>

      {/* Add form */}
      {adding ? (
        <div className="flex flex-col gap-1.5 border border-amber-100 rounded-xl p-2.5 bg-amber-50/50">
          <input
            autoFocus
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
            className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-amber-400"
          />
          <div className="flex gap-1.5">
            <input
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="Amount"
              type="number"
              className="w-24 text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-amber-400"
            />
            {members.length > 0 ? (
              <select
                value={form.paidBy}
                onChange={(e) => setForm({ ...form, paidBy: e.target.value })}
                className="flex-1 text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-amber-400 bg-white"
              >
                <option value="">Everyone paid</option>
                {members.map((m) => (
                  <option key={m.id} value={m.name}>{m.name} paid</option>
                ))}
              </select>
            ) : (
              <input
                value={form.paidBy}
                onChange={(e) => setForm({ ...form, paidBy: e.target.value })}
                placeholder="Who paid? (optional)"
                className="flex-1 text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-amber-400"
              />
            )}
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={addEntry}
              className="flex-1 py-1.5 bg-amber-400 hover:bg-amber-500 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Add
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
          className="text-sm text-amber-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg py-1.5 transition-colors"
        >
          + Add Expense
        </button>
      )}
    </div>
  );
}

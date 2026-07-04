"use client";

import { useState } from "react";
import type { CustomData } from "../../_types/widget";

interface Props {
  data: CustomData;
  onDataChange: (data: CustomData) => void;
}

export default function CustomWidget({ data, onDataChange }: Props) {
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(data.notes);

  const updateField = (id: string, value: string) => {
    onDataChange({
      ...data,
      fields: data.fields.map((f) => (f.id === id ? { ...f, value } : f)),
    });
  };

  const commitNote = () => {
    onDataChange({ ...data, notes: noteDraft });
    setEditingNote(false);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Fields */}
      {data.fields.length > 0 && (
        <div className="flex flex-col gap-2">
          {data.fields.map((field) => (
            <div key={field.id}>
              <label className="text-xs font-medium text-gray-500 mb-1 block">{field.label}</label>
              <input
                value={field.value}
                onChange={(e) => updateField(field.id, e.target.value)}
                placeholder={`Enter ${field.label.toLowerCase()}...`}
                className="w-full text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-violet-400"
              />
            </div>
          ))}
        </div>
      )}

      {/* Notes */}
      <div>
        {data.fields.length > 0 && <div className="h-px bg-gray-100 mb-3" />}
        {editingNote ? (
          <textarea
            autoFocus
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onBlur={commitNote}
            rows={4}
            placeholder="Notes..."
            className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-violet-400 resize-none"
          />
        ) : (
          <div
            onClick={() => { setNoteDraft(data.notes); setEditingNote(true); }}
            className="min-h-[60px] text-sm text-gray-600 cursor-text rounded-xl px-3 py-2 bg-violet-50/40 hover:bg-violet-50 transition-colors whitespace-pre-wrap"
          >
            {data.notes || <span className="text-gray-300 italic">Click to add notes...</span>}
          </div>
        )}
      </div>

      {data.fields.length === 0 && !data.notes && (
        <p className="text-xs text-gray-300 italic text-center py-1">
          Customize this widget by editing its title or adding content
        </p>
      )}
    </div>
  );
}

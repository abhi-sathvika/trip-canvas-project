"use client";

import { useState } from "react";
import { TEMPLATES } from "../_templates";
import type { TemplateId } from "../_types/template";

interface Props {
  onLoadTemplate: (id: TemplateId) => void;
  onClearCanvas: () => void;
}

export default function TemplateSidebar({ onLoadTemplate, onClearCanvas }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div
      className={`fixed left-0 top-0 h-full bg-white border-r border-gray-100 shadow-sm z-50 flex flex-col transition-all duration-200 ${
        collapsed ? "w-12" : "w-56"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-4 border-b border-gray-100">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-lg">🗺️</span>
            <span className="text-sm font-bold text-gray-800">Templates</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors ml-auto"
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      {!collapsed && (
        <>
          {/* Templates list */}
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-medium px-1 mb-1">
              Trip Templates
            </p>
            {Object.values(TEMPLATES).map((template) => (
              <button
                key={template.id}
                onClick={() => onLoadTemplate(template.id)}
                className="w-full text-left rounded-xl border border-gray-100 p-3 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{template.emoji}</span>
                  <span className="text-sm font-semibold text-gray-800 group-hover:text-indigo-700">
                    {template.name}
                  </span>
                </div>
                <p className="text-xs text-gray-400 leading-snug">{template.description}</p>
              </button>
            ))}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-100">
            {confirmClear ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs text-gray-500 text-center">Clear all widgets?</p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => { onClearCanvas(); setConfirmClear(false); }}
                    className="flex-1 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-colors"
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="w-full py-2 text-xs text-gray-400 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
              >
                Clear Canvas
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

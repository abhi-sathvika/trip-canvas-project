"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useRef, useState, useCallback, useEffect } from "react";
import WidgetRenderer from "./WidgetRenderer";
import type { CanvasWidget, DataForKind, WidgetKind, WidgetSize } from "../_types/widget";
import { getWidgetConfig } from "../_registry";

interface Props {
  widget: CanvasWidget;
  onDataChange: (id: string, data: DataForKind<WidgetKind>) => void;
  onRemove: (id: string) => void;
  onResize: (id: string, size: WidgetSize) => void;
}

const KIND_ACCENT: Record<string, string> = {
  checklist: "border-t-emerald-400",
  calendar: "border-t-indigo-400",
  expense: "border-t-amber-400",
  links: "border-t-blue-400",
  reservations: "border-t-pink-400",
  custom: "border-t-violet-400",
};

const DEFAULT_WIDTH = 300;
const DEFAULT_HEIGHT_AUTO = undefined; // auto height by default
const MIN_WIDTH = 220;
const MIN_HEIGHT = 120;

export default function WidgetFrame({ widget, onDataChange, onRemove, onResize }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: widget.id,
  });

  const width = widget.size?.width ?? DEFAULT_WIDTH;
  const height = widget.size?.height ?? DEFAULT_HEIGHT_AUTO;

  // Resize state
  const resizing = useRef(false);
  const resizeStart = useRef({ x: 0, y: 0, w: width, h: height ?? 200 });
  const frameRef = useRef<HTMLDivElement>(null);

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const currentH = frameRef.current?.offsetHeight ?? height ?? 200;
      resizing.current = true;
      resizeStart.current = { x: e.clientX, y: e.clientY, w: width, h: currentH };

      const onMove = (ev: MouseEvent) => {
        if (!resizing.current) return;
        const newW = Math.max(MIN_WIDTH, resizeStart.current.w + (ev.clientX - resizeStart.current.x));
        const newH = Math.max(MIN_HEIGHT, resizeStart.current.h + (ev.clientY - resizeStart.current.y));
        onResize(widget.id, { width: Math.round(newW), height: Math.round(newH) });
      };

      const onUp = () => {
        resizing.current = false;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [widget.id, width, height, onResize]
  );

  // Editable title
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(widget.data.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitleDraft(widget.data.title);
  }, [widget.data.title]);

  useEffect(() => {
    if (editingTitle) titleInputRef.current?.select();
  }, [editingTitle]);

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== widget.data.title) {
      onDataChange(widget.id, { ...widget.data, title: trimmed } as DataForKind<WidgetKind>);
    } else {
      setTitleDraft(widget.data.title);
    }
    setEditingTitle(false);
  };

  const config = getWidgetConfig(widget.kind);
  const accent = KIND_ACCENT[widget.kind] ?? "border-t-gray-300";

  const style: React.CSSProperties = {
    position: "absolute",
    left: widget.position.x,
    top: widget.position.y,
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 1000 : 1,
    opacity: isDragging ? 0.85 : 1,
    width,
    ...(height !== undefined ? { height } : {}),
  };

  return (
    <div
      ref={(node) => {
        setNodeRef(node);
        (frameRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      style={style}
      className={`bg-white rounded-2xl shadow-md border border-gray-100 border-t-4 ${accent} overflow-hidden transition-shadow flex flex-col ${
        isDragging ? "shadow-2xl" : "hover:shadow-lg"
      }`}
    >
      {/* Drag handle / header */}
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-between px-4 py-3 cursor-grab active:cursor-grabbing select-none bg-white flex-shrink-0"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-base flex-shrink-0">{config.emoji}</span>
          {editingTitle ? (
            <input
              ref={titleInputRef}
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTitle();
                if (e.key === "Escape") { setTitleDraft(widget.data.title); setEditingTitle(false); }
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="flex-1 text-sm font-semibold text-gray-800 border-b border-indigo-400 outline-none bg-transparent min-w-0"
            />
          ) : (
            <h3
              className="text-sm font-semibold text-gray-800 truncate max-w-[180px] cursor-text hover:text-indigo-600 transition-colors"
              onPointerDown={(e) => e.stopPropagation()}
              onDoubleClick={() => setEditingTitle(true)}
              title="Double-click to rename"
            >
              {widget.data.title}
            </h3>
          )}
        </div>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onRemove(widget.id)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors text-xs flex-shrink-0"
        >
          ✕
        </button>
      </div>

      {/* Divider */}
      <div className="h-px bg-gray-50 mx-4 flex-shrink-0" />

      {/* Widget content */}
      <div className="px-4 py-3 flex-1 overflow-auto">
        <WidgetRenderer
          widget={widget}
          onDataChange={(data) => onDataChange(widget.id, data)}
        />
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={handleResizeMouseDown}
        className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize flex items-end justify-end pb-0.5 pr-0.5 opacity-30 hover:opacity-70 transition-opacity"
        title="Drag to resize"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M9 1L1 9M9 5L5 9M9 9L9 9" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

"use client";

import WidgetFrame from "./WidgetFrame";
import EmptyState from "./EmptyState";
import type { CanvasWidget, DataForKind, WidgetKind, WidgetSize } from "../_types/widget";

interface Props {
  widgets: CanvasWidget[];
  onDataChange: (id: string, data: DataForKind<WidgetKind>) => void;
  onRemove: (id: string) => void;
  onResize: (id: string, size: WidgetSize) => void;
}

export default function CanvasBoard({ widgets, onDataChange, onRemove, onResize }: Props) {
  return (
    <div
      className="relative"
      style={{
        width: "4000px",
        height: "3000px",
        backgroundImage: "radial-gradient(circle, #d1d5db 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    >
      {widgets.length === 0 && <EmptyState />}
      {widgets.map((widget) => (
        <WidgetFrame
          key={widget.id}
          widget={widget}
          onDataChange={onDataChange}
          onRemove={onRemove}
          onResize={onResize}
        />
      ))}
    </div>
  );
}

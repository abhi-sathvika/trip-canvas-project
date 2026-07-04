"use client";

import { getWidgetConfig } from "../_registry";
import type { CanvasWidget, DataForKind, WidgetKind } from "../_types/widget";

interface Props {
  widget: CanvasWidget;
  onDataChange: (data: DataForKind<WidgetKind>) => void;
}

export default function WidgetRenderer({ widget, onDataChange }: Props) {
  const { component: Component } = getWidgetConfig(widget.kind);
  return <Component data={widget.data} onDataChange={onDataChange} />;
}

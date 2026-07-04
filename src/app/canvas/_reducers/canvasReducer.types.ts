import type { CanvasWidget, WidgetKind, WidgetPosition, WidgetSize, DataForKind } from "../_types/widget";
import type { TemplateId } from "../_types/template";

export interface CanvasState {
  widgets: CanvasWidget[];
}

export type CanvasAction =
  | { type: "ADD_WIDGET"; kind: WidgetKind; position: WidgetPosition }
  | { type: "ADD_CUSTOM_WIDGET"; position: WidgetPosition; data: DataForKind<"custom"> }
  | { type: "MOVE_WIDGET"; id: string; dx: number; dy: number }
  | { type: "RESIZE_WIDGET"; id: string; size: WidgetSize }
  | { type: "REMOVE_WIDGET"; id: string }
  | { type: "UPDATE_WIDGET_DATA"; id: string; data: DataForKind<WidgetKind> }
  | { type: "LOAD_TEMPLATE"; templateId: TemplateId }
  | { type: "CLEAR_CANVAS" };

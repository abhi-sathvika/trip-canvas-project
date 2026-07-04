import type { CanvasWidget } from "./widget";

export type TemplateId = "road-trip" | "weekend-flight";

export interface CanvasTemplate {
  id: TemplateId;
  name: string;
  description: string;
  emoji: string;
  widgets: Omit<CanvasWidget, "id">[];
}

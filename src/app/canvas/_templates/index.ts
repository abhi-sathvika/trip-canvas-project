import type { TemplateId } from "../_types/template";
import type { CanvasTemplate } from "../_types/template";
import { roadTripTemplate } from "./roadTrip.template";
import { weekendFlightTemplate } from "./weekendFlight.template";

export const TEMPLATES: Record<TemplateId, CanvasTemplate> = {
  "road-trip": roadTripTemplate,
  "weekend-flight": weekendFlightTemplate,
};

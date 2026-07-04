import type { CanvasState, CanvasAction } from "./canvasReducer.types";
import type { CanvasWidget } from "../_types/widget";
import { TEMPLATES } from "../_templates";
import { WIDGET_REGISTRY } from "../_registry";

export const initialState: CanvasState = { widgets: [] };

export function canvasReducer(state: CanvasState, action: CanvasAction): CanvasState {
  switch (action.type) {
    case "ADD_WIDGET": {
      const entry = WIDGET_REGISTRY[action.kind];
      const widget: CanvasWidget = {
        id: crypto.randomUUID(),
        kind: action.kind,
        position: action.position,
        data: entry.createDefaultData(),
      } as CanvasWidget;
      return { ...state, widgets: [...state.widgets, widget] };
    }

    case "ADD_CUSTOM_WIDGET": {
      const widget: CanvasWidget = {
        id: crypto.randomUUID(),
        kind: "custom",
        position: action.position,
        data: action.data,
      } as CanvasWidget;
      return { ...state, widgets: [...state.widgets, widget] };
    }

    case "MOVE_WIDGET": {
      return {
        ...state,
        widgets: state.widgets.map((w) =>
          w.id === action.id
            ? { ...w, position: { x: w.position.x + action.dx, y: w.position.y + action.dy } }
            : w
        ),
      };
    }

    case "RESIZE_WIDGET": {
      return {
        ...state,
        widgets: state.widgets.map((w) =>
          w.id === action.id ? { ...w, size: action.size } : w
        ),
      };
    }

    case "REMOVE_WIDGET": {
      return { ...state, widgets: state.widgets.filter((w) => w.id !== action.id) };
    }

    case "UPDATE_WIDGET_DATA": {
      return {
        ...state,
        widgets: state.widgets.map((w) =>
          w.id === action.id ? ({ ...w, data: action.data } as CanvasWidget) : w
        ),
      };
    }

    case "LOAD_TEMPLATE": {
      const template = TEMPLATES[action.templateId];
      const widgets: CanvasWidget[] = template.widgets.map((w) => ({
        ...w,
        id: crypto.randomUUID(),
      })) as CanvasWidget[];
      return { widgets };
    }

    case "CLEAR_CANVAS": {
      return { widgets: [] };
    }

    default:
      return state;
  }
}

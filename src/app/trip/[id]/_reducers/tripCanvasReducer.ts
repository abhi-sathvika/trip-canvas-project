import { canvasReducer } from "@/app/canvas/_reducers/canvasReducer";
import type { CanvasState, CanvasAction } from "@/app/canvas/_reducers/canvasReducer.types";
import type { CanvasWidget } from "@/app/canvas/_types/widget";

type ExtendedAction =
  | CanvasAction
  | { type: "SYNC_WIDGET"; widget: CanvasWidget }
  | { type: "LOAD_REMOTE_WIDGET"; widget: CanvasWidget }
  | { type: "REPLACE_OPTIMISTIC"; tempId: string; widget: CanvasWidget };

export function tripCanvasReducer(state: CanvasState, action: ExtendedAction): CanvasState {
  switch (action.type) {
    case "SYNC_WIDGET": {
      const exists = state.widgets.some((w) => w.id === action.widget.id);
      if (!exists) return state;
      return {
        ...state,
        widgets: state.widgets.map((w) => w.id === action.widget.id ? action.widget : w),
      };
    }

    case "LOAD_REMOTE_WIDGET": {
      // Only add if not already tracked (prevents echo from own writes)
      if (state.widgets.some((w) => w.id === action.widget.id)) return state;
      return { ...state, widgets: [...state.widgets, action.widget] };
    }

    case "REPLACE_OPTIMISTIC": {
      // Swap the temporary client-generated id with the real DB id
      return {
        ...state,
        widgets: state.widgets.map((w) =>
          w.id === action.tempId ? { ...action.widget } : w
        ),
      };
    }

    default:
      return canvasReducer(state, action as CanvasAction);
  }
}

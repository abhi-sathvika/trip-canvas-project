"use client";

import { useReducer, useCallback } from "react";
import { canvasReducer, initialState } from "../_reducers/canvasReducer";
import type { WidgetKind, WidgetPosition, WidgetSize, DataForKind, CustomData } from "../_types/widget";
import type { TemplateId } from "../_types/template";

export function useCanvasState() {
  const [state, dispatch] = useReducer(canvasReducer, initialState);

  const addWidget = useCallback((kind: WidgetKind, position: WidgetPosition) => {
    dispatch({ type: "ADD_WIDGET", kind, position });
  }, []);

  const moveWidget = useCallback((id: string, dx: number, dy: number) => {
    dispatch({ type: "MOVE_WIDGET", id, dx, dy });
  }, []);

  const addCustomWidget = useCallback((data: CustomData, position: WidgetPosition) => {
    dispatch({ type: "ADD_CUSTOM_WIDGET", position, data });
  }, []);

  const resizeWidget = useCallback((id: string, size: WidgetSize) => {
    dispatch({ type: "RESIZE_WIDGET", id, size });
  }, []);

  const removeWidget = useCallback((id: string) => {
    dispatch({ type: "REMOVE_WIDGET", id });
  }, []);

  const updateWidgetData = useCallback((id: string, data: DataForKind<WidgetKind>) => {
    dispatch({ type: "UPDATE_WIDGET_DATA", id, data });
  }, []);

  const loadTemplate = useCallback((templateId: TemplateId) => {
    dispatch({ type: "LOAD_TEMPLATE", templateId });
  }, []);

  const clearCanvas = useCallback(() => {
    dispatch({ type: "CLEAR_CANVAS" });
  }, []);

  return { state, addWidget, addCustomWidget, moveWidget, resizeWidget, removeWidget, updateWidgetData, loadTemplate, clearCanvas };
}

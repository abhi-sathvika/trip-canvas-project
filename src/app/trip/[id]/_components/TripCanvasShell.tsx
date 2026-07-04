"use client";

import { useState, useEffect, useCallback, useReducer } from "react";
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { createClient } from "@/lib/supabase/client";
import { tripCanvasReducer } from "../_reducers/tripCanvasReducer";
import CanvasBoard from "@/app/canvas/_components/CanvasBoard";
import TemplateSidebar from "@/app/canvas/_components/TemplateSidebar";
import AddWidgetButton from "@/app/canvas/_components/AddWidgetButton";
import TripShareModal from "./TripShareModal";
import type { CanvasWidget, WidgetKind, CustomData, DataForKind, WidgetSize } from "@/app/canvas/_types/widget";
import type { TemplateId } from "@/app/canvas/_types/template";
import { TEMPLATES } from "@/app/canvas/_templates";
import { WIDGET_REGISTRY } from "@/app/canvas/_registry";
import {
  createWidgetAction,
  updateWidgetDataAction,
  moveWidgetAction,
  resizeWidgetAction,
  deleteWidgetAction,
} from "@/actions/widgets";
import type { TripWithMeta } from "@/lib/db/trips";

const SIDEBAR_WIDTH = 224;

interface Props {
  trip: TripWithMeta;
  initialWidgets: CanvasWidget[];
  currentUserId: string;
}

export default function TripCanvasShell({ trip, initialWidgets, currentUserId }: Props) {
  const [widgets, dispatch] = useReducer(tripCanvasReducer, { widgets: initialWidgets });
  const [shareOpen, setShareOpen] = useState(false);

  const supabase = createClient();

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`trip-widgets-${trip.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "widgets",
          filter: `trip_id=eq.${trip.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as import("@/types/database").Database["public"]["Tables"]["widgets"]["Row"];
            const incoming = {
              id: row.id,
              kind: row.type as WidgetKind,
              position: { x: row.position_x, y: row.position_y },
              size: row.width != null && row.height != null ? { width: row.width, height: row.height } : undefined,
              data: row.data,
            } as unknown as CanvasWidget;
            // Only apply if not already present (avoids double-adding optimistic widget)
            dispatch({ type: "LOAD_REMOTE_WIDGET", widget: incoming });
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as import("@/types/database").Database["public"]["Tables"]["widgets"]["Row"];
            dispatch({
              type: "SYNC_WIDGET",
              widget: {
                id: row.id,
                kind: row.type as WidgetKind,
                position: { x: row.position_x, y: row.position_y },
                size: row.width != null && row.height != null ? { width: row.width, height: row.height } : undefined,
                data: row.data,
              } as unknown as CanvasWidget,
            });
          } else if (payload.eventType === "DELETE") {
            dispatch({ type: "REMOVE_WIDGET", id: payload.old.id as string });
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [trip.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, delta } = event;
    if (delta.x === 0 && delta.y === 0) return;
    const id = active.id as string;
    // Optimistic update
    dispatch({ type: "MOVE_WIDGET", id, dx: delta.x, dy: delta.y });
    const widget = widgets.widgets.find((w) => w.id === id);
    if (widget) {
      await moveWidgetAction(id, widget.position.x + delta.x, widget.position.y + delta.y);
    }
  }, [widgets.widgets]);

  const handleAddWidget = useCallback(async (kind: WidgetKind) => {
    const offset = widgets.widgets.length * 24;
    const position = { x: SIDEBAR_WIDTH + 80 + offset, y: 80 + offset };
    const entry = WIDGET_REGISTRY[kind];
    const optimisticId = crypto.randomUUID();
    // Optimistic add
    dispatch({ type: "ADD_WIDGET", kind, position });
    const saved = await createWidgetAction(trip.id, {
      kind,
      position,
      data: entry.createDefaultData(),
    });
    dispatch({ type: "REPLACE_OPTIMISTIC", tempId: optimisticId, widget: saved });
  }, [trip.id, widgets.widgets.length]);

  const handleAddCustom = useCallback(async (data: CustomData) => {
    const offset = widgets.widgets.length * 24;
    const position = { x: SIDEBAR_WIDTH + 80 + offset, y: 80 + offset };
    dispatch({ type: "ADD_CUSTOM_WIDGET", position, data });
    await createWidgetAction(trip.id, { kind: "custom", position, data });
  }, [trip.id, widgets.widgets.length]);

  const handleDataChange = useCallback(async (id: string, data: DataForKind<WidgetKind>) => {
    dispatch({ type: "UPDATE_WIDGET_DATA", id, data });
    await updateWidgetDataAction(id, data as unknown as Record<string, unknown>);
  }, []);

  const handleRemove = useCallback(async (id: string) => {
    dispatch({ type: "REMOVE_WIDGET", id });
    await deleteWidgetAction(id);
  }, []);

  const handleResize = useCallback(async (id: string, size: WidgetSize) => {
    dispatch({ type: "RESIZE_WIDGET", id, size });
    await resizeWidgetAction(id, size.width, size.height);
  }, []);

  const handleLoadTemplate = useCallback(async (templateId: TemplateId) => {
    // Delete existing widgets from DB
    await Promise.all(widgets.widgets.map((w) => deleteWidgetAction(w.id)));
    // Create template widgets
    const template = TEMPLATES[templateId];
    dispatch({ type: "LOAD_TEMPLATE", templateId });
    for (const w of template.widgets) {
      await createWidgetAction(trip.id, {
        kind: w.kind,
        position: w.position,
        size: w.size,
        data: w.data,
      } as Omit<CanvasWidget, "id">);
    }
  }, [trip.id, widgets.widgets]);

  const handleClearCanvas = useCallback(async () => {
    await Promise.all(widgets.widgets.map((w) => deleteWidgetAction(w.id)));
    dispatch({ type: "CLEAR_CANVAS" });
  }, [widgets.widgets]);

  // Members derived from trip_members for expense widget sync
  const members = trip.trip_members.map((m, i) => ({
    id: m.user_id,
    name: `Member ${i + 1}`,
    color: MEMBER_COLORS[i % MEMBER_COLORS.length],
  }));

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <TemplateSidebar onLoadTemplate={handleLoadTemplate} onClearCanvas={handleClearCanvas} />

      {/* Back + share bar */}
      <div className="fixed top-4 right-6 z-40 flex items-center gap-2">
        <a
          href="/dashboard"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md text-sm font-medium text-gray-600 hover:text-gray-900 transition-all"
        >
          ← Dashboard
        </a>
        <button
          onClick={() => setShareOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-300 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-all"
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M11.5 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM8.5 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM11.5 10a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor"/>
            <path d="M3.5 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor"/>
            <path d="M5 6.5L10 4M5 8L10 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          Share
        </button>
      </div>

      {shareOpen && (
        <TripShareModal
          tripId={trip.id}
          tripName={trip.name}
          onClose={() => setShareOpen(false)}
        />
      )}

      <div
        className="overflow-auto"
        style={{ position: "fixed", top: 0, left: SIDEBAR_WIDTH, right: 0, bottom: 0 }}
      >
        <CanvasBoard
          widgets={widgets.widgets}
          onDataChange={handleDataChange}
          onRemove={handleRemove}
          onResize={handleResize}
        />
      </div>

      <AddWidgetButton onAdd={handleAddWidget} onAddCustom={handleAddCustom} members={members} />
    </DndContext>
  );
}

const MEMBER_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#3b82f6", "#84cc16",
];

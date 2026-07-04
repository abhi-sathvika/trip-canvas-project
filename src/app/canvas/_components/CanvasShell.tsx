"use client";

import { useState } from "react";
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { useCanvasState } from "../_hooks/useCanvasState";
import CanvasBoard from "./CanvasBoard";
import TemplateSidebar from "./TemplateSidebar";
import AddWidgetButton from "./AddWidgetButton";
import ShareModal from "./ShareModal";
import type { WidgetKind, CustomData } from "../_types/widget";

const SIDEBAR_WIDTH = 224; // 56 * 4 = w-56

export default function CanvasShell() {
  const { state, addWidget, addCustomWidget, moveWidget, resizeWidget, removeWidget, updateWidgetData, loadTemplate, clearCanvas } =
    useCanvasState();

  const [shareOpen, setShareOpen] = useState(false);
  const [members, setMembers] = useState<{ id: string; name: string; color: string }[]>([]);

  const handleMembersChange = (newMembers: typeof members) => {
    setMembers(newMembers);
    // Sync members into all expense widgets so they can compute splits
    state.widgets.forEach((w) => {
      if (w.kind === "expense") {
        updateWidgetData(w.id, { ...w.data, members: newMembers } as import("../_types/widget").DataForKind<"expense">);
      }
    });
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    if (delta.x === 0 && delta.y === 0) return;
    moveWidget(active.id as string, delta.x, delta.y);
  };

  const handleAddWidget = (kind: WidgetKind) => {
    const offset = state.widgets.length * 24;
    addWidget(kind, { x: SIDEBAR_WIDTH + 80 + offset, y: 80 + offset });
  };

  const handleAddCustom = (data: CustomData) => {
    const offset = state.widgets.length * 24;
    addCustomWidget(data, { x: SIDEBAR_WIDTH + 80 + offset, y: 80 + offset });
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      {/* Sidebar */}
      <TemplateSidebar onLoadTemplate={loadTemplate} onClearCanvas={clearCanvas} />

      {/* Top-right share button */}
      <button
        onClick={() => setShareOpen(true)}
        className="fixed top-4 right-6 z-40 flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-300 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-all"
      >
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M11.5 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM8.5 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM11.5 10a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor" />
          <path d="M3.5 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor" />
          <path d="M5 6.5L10 4M5 8L10 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        Share
        {members.length > 0 && (
          <span className="flex -space-x-1">
            {members.slice(0, 3).map((m) => (
              <span
                key={m.id}
                className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white"
                style={{ backgroundColor: m.color }}
                title={m.name}
              >
                {m.name[0].toUpperCase()}
              </span>
            ))}
            {members.length > 3 && (
              <span className="w-5 h-5 rounded-full border-2 border-white bg-gray-300 flex items-center justify-center text-[10px] font-bold text-gray-600">
                +{members.length - 3}
              </span>
            )}
          </span>
        )}
      </button>

      {/* Share modal */}
      {shareOpen && (
        <ShareModal members={members} onMembersChange={handleMembersChange} onClose={() => setShareOpen(false)} />
      )}

      {/* Scrollable canvas area, offset by sidebar */}
      <div
        className="overflow-auto"
        style={{
          position: "fixed",
          top: 0,
          left: SIDEBAR_WIDTH,
          right: 0,
          bottom: 0,
        }}
      >
        <CanvasBoard
          widgets={state.widgets}
          onDataChange={updateWidgetData}
          onRemove={removeWidget}
          onResize={resizeWidget}
        />
      </div>

      {/* FAB */}
      <AddWidgetButton onAdd={handleAddWidget} onAddCustom={handleAddCustom} members={members} />
    </DndContext>
  );
}

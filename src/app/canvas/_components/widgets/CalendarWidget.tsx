"use client";

import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CalendarData } from "../../_types/widget";

interface Props {
  data: CalendarData;
  onDataChange: (data: CalendarData) => void;
}

interface CalendarItem {
  id: string;
  text: string;
  time?: string;
}

function SortableItem({
  item,
  dayIndex,
  onRemove,
  onTimeChange,
}: {
  item: CalendarItem;
  dayIndex: number;
  onRemove: (dayIndex: number, itemId: string) => void;
  onTimeChange: (dayIndex: number, itemId: string, time: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const [editingTime, setEditingTime] = useState(false);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-1.5 group py-0.5"
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="mt-1 text-gray-200 hover:text-gray-400 cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
          <circle cx="3" cy="3" r="1.2" />
          <circle cx="7" cy="3" r="1.2" />
          <circle cx="3" cy="7" r="1.2" />
          <circle cx="7" cy="7" r="1.2" />
          <circle cx="3" cy="11" r="1.2" />
          <circle cx="7" cy="11" r="1.2" />
        </svg>
      </button>

      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-300 flex-shrink-0" />

      <div className="flex-1 min-w-0">
        <span className="text-sm text-gray-700 leading-snug block">{item.text}</span>
        {item.time ? (
          editingTime ? (
            <input
              autoFocus
              type="time"
              value={item.time}
              onChange={(e) => onTimeChange(dayIndex, item.id, e.target.value)}
              onBlur={() => setEditingTime(false)}
              className="mt-0.5 text-xs border border-indigo-200 rounded px-1.5 py-0.5 outline-none focus:border-indigo-400 w-24"
            />
          ) : (
            <button
              onClick={() => setEditingTime(true)}
              className="mt-0.5 text-xs text-indigo-400 hover:text-indigo-600 font-medium"
            >
              {item.time}
            </button>
          )
        ) : (
          <button
            onClick={() => { onTimeChange(dayIndex, item.id, "09:00"); setEditingTime(true); }}
            className="mt-0.5 text-xs text-gray-300 hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            + time
          </button>
        )}
      </div>

      <button
        onClick={() => onRemove(dayIndex, item.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs mt-0.5 flex-shrink-0"
      >
        ✕
      </button>
    </div>
  );
}

export default function CalendarWidget({ data, onDataChange }: Props) {
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [newItem, setNewItem] = useState("");
  const [newTime, setNewTime] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const addItemToDay = (dayIndex: number) => {
    if (!newItem.trim()) return;
    const updated = data.days.map((day, i) =>
      i === dayIndex
        ? {
            ...day,
            items: [
              ...day.items,
              { id: crypto.randomUUID(), text: newItem.trim(), time: newTime || undefined },
            ],
          }
        : day
    );
    onDataChange({ ...data, days: updated });
    setNewItem("");
    setNewTime("");
    setEditingDay(null);
  };

  const removeItem = (dayIndex: number, itemId: string) => {
    const updated = data.days.map((day, i) =>
      i === dayIndex ? { ...day, items: day.items.filter((it) => it.id !== itemId) } : day
    );
    onDataChange({ ...data, days: updated });
  };

  const updateItemTime = (dayIndex: number, itemId: string, time: string) => {
    const updated = data.days.map((day, i) =>
      i === dayIndex
        ? { ...day, items: day.items.map((it) => (it.id === itemId ? { ...it, time: time || undefined } : it)) }
        : day
    );
    onDataChange({ ...data, days: updated });
  };

  const handleDragEnd = (dayIndex: number, event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const day = data.days[dayIndex];
    const oldIndex = day.items.findIndex((it) => it.id === active.id);
    const newIndex = day.items.findIndex((it) => it.id === over.id);
    const reordered = arrayMove(day.items, oldIndex, newIndex);
    const updated = data.days.map((d, i) => (i === dayIndex ? { ...d, items: reordered } : d));
    onDataChange({ ...data, days: updated });
  };

  const addDay = () => {
    onDataChange({
      ...data,
      days: [
        ...data.days,
        { date: `Day ${data.days.length + 1}`, items: [] },
      ],
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
        {data.days.map((day, dayIndex) => (
          <div key={dayIndex} className="border border-gray-100 rounded-xl overflow-hidden">
            {/* Day header */}
            <div className="flex items-center justify-between bg-indigo-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
                {day.date}
              </span>
              <button
                onClick={() => { setEditingDay(dayIndex); setNewItem(""); setNewTime(""); }}
                className="text-indigo-400 hover:text-indigo-600 text-xs"
              >
                + add
              </button>
            </div>

            {/* Sortable items */}
            <div className="px-3 py-2 flex flex-col gap-0.5">
              {day.items.length === 0 && (
                <p className="text-xs text-gray-300 italic">Nothing planned yet</p>
              )}

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(e) => handleDragEnd(dayIndex, e)}
              >
                <SortableContext
                  items={day.items.map((it) => it.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {day.items.map((item) => (
                    <SortableItem
                      key={item.id}
                      item={item}
                      dayIndex={dayIndex}
                      onRemove={removeItem}
                      onTimeChange={updateItemTime}
                    />
                  ))}
                </SortableContext>
              </DndContext>

              {editingDay === dayIndex && (
                <div className="flex flex-col gap-1 mt-1.5 border-t border-indigo-50 pt-1.5">
                  <input
                    autoFocus
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addItemToDay(dayIndex);
                      if (e.key === "Escape") setEditingDay(null);
                    }}
                    placeholder="Activity..."
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-indigo-400"
                  />
                  <div className="flex gap-1.5 items-center">
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-indigo-400 w-28 text-gray-500"
                    />
                    <span className="text-xs text-gray-400 flex-1">optional time</span>
                    <button
                      onClick={() => addItemToDay(dayIndex)}
                      className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-medium"
                    >
                      OK
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={addDay}
        className="text-sm text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg py-1.5 transition-colors text-center"
      >
        + Add Day
      </button>
    </div>
  );
}

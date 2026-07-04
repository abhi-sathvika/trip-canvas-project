'use server'

import {
  createWidget,
  updateWidgetData,
  moveWidget,
  resizeWidget,
  deleteWidget,
} from '@/lib/db/widgets'
import type { CanvasWidget } from '@/app/canvas/_types/widget'

export async function createWidgetAction(
  tripId: string,
  widget: Omit<CanvasWidget, 'id'>
): Promise<CanvasWidget> {
  return createWidget(tripId, widget)
}

export async function updateWidgetDataAction(
  widgetId: string,
  data: Record<string, unknown>
): Promise<void> {
  await updateWidgetData(widgetId, data)
}

export async function moveWidgetAction(
  widgetId: string,
  x: number,
  y: number
): Promise<void> {
  await moveWidget(widgetId, x, y)
}

export async function resizeWidgetAction(
  widgetId: string,
  width: number,
  height: number
): Promise<void> {
  await resizeWidget(widgetId, width, height)
}

export async function deleteWidgetAction(widgetId: string): Promise<void> {
  await deleteWidget(widgetId)
}

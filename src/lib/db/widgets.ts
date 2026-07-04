'use server'

import { createClient } from '@/lib/supabase/server'
import type { Database, Json } from '@/types/database'
import type { CanvasWidget, WidgetKind } from '@/app/canvas/_types/widget'

type WidgetRow = Database['public']['Tables']['widgets']['Row']

function dbRowToCanvasWidget(row: WidgetRow): CanvasWidget {
  return {
    id: row.id,
    kind: row.type as WidgetKind,
    position: { x: row.position_x, y: row.position_y },
    size: row.width != null && row.height != null
      ? { width: row.width, height: row.height }
      : undefined,
    data: row.data,
  } as unknown as CanvasWidget
}

export async function getWidgets(tripId: string): Promise<CanvasWidget[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('widgets')
    .select('*')
    .eq('trip_id', tripId)
    .order('updated_at', { ascending: true })

  if (error) throw error
  return (data ?? []).map(dbRowToCanvasWidget)
}

export async function createWidget(
  tripId: string,
  widget: Omit<CanvasWidget, 'id'>
): Promise<CanvasWidget> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const { data, error } = await supabase
    .from('widgets')
    .insert({
      trip_id: tripId,
      type: widget.kind,
      position_x: widget.position.x,
      position_y: widget.position.y,
      width: widget.size?.width ?? null,
      height: widget.size?.height ?? null,
      data: widget.data as unknown as Json,
      created_by: user.id,
    })
    .select()
    .single()

  if (error) throw error
  return dbRowToCanvasWidget(data)
}

export async function updateWidgetData(
  widgetId: string,
  data: Record<string, unknown>
): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('widgets')
    .update({ data: data as Json })
    .eq('id', widgetId)

  if (error) throw error
}

export async function moveWidget(
  widgetId: string,
  position_x: number,
  position_y: number
): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('widgets')
    .update({ position_x, position_y })
    .eq('id', widgetId)

  if (error) throw error
}

export async function resizeWidget(
  widgetId: string,
  width: number,
  height: number
): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('widgets')
    .update({ width, height })
    .eq('id', widgetId)

  if (error) throw error
}

export async function deleteWidget(widgetId: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('widgets')
    .delete()
    .eq('id', widgetId)

  if (error) throw error
}

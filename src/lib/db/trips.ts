'use server'

import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database'

type TripRow = Database['public']['Tables']['trips']['Row']
type TripMemberRow = Database['public']['Tables']['trip_members']['Row']

export interface TripWithMeta extends TripRow {
  trip_members: TripMemberRow[]
}

export async function getMyTrips(): Promise<TripWithMeta[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('trips')
    .select('*, trip_members(*)')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as TripWithMeta[]
}

export async function getTrip(tripId: string): Promise<TripWithMeta | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('trips')
    .select('*, trip_members(*)')
    .eq('id', tripId)
    .single()

  if (error) return null
  return data as TripWithMeta
}

export async function createTrip(name: string): Promise<TripRow> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  // security definer function inserts trip + owner member atomically,
  // avoiding the RLS chicken-and-egg (trip has no members when .select() runs)
  const { data: tripId, error: rpcError } = await supabase
    .rpc('create_trip', { p_name: name })

  if (rpcError) throw rpcError

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select()
    .eq('id', tripId)
    .single()

  if (tripError) throw tripError
  return trip
}

export async function deleteTrip(tripId: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('trips')
    .delete()
    .eq('id', tripId)

  if (error) throw error
}

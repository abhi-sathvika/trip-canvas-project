'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function createInviteToken(tripId: string): Promise<string> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  const token = crypto.randomUUID()

  const { error } = await supabase
    .from('trip_invites')
    .insert({ trip_id: tripId, token, created_by: user.id })

  if (error) throw error
  return token
}

export async function acceptInvite(token: string): Promise<string> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthenticated')

  // Use admin client to read invite (bypasses RLS so unauthenticated callers can't abuse it,
  // but we already checked user above)
  const admin = createAdminClient()
  const { data: invite, error: inviteError } = await admin
    .from('trip_invites')
    .select('*')
    .eq('token', token)
    .single()

  if (inviteError || !invite) throw new Error('Invalid or expired invite')

  if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
    throw new Error('Invite has expired')
  }

  // Upsert — silently succeeds if already a member
  const { error } = await supabase
    .from('trip_members')
    .upsert({ trip_id: invite.trip_id, user_id: user.id, role: 'editor' }, {
      onConflict: 'trip_id,user_id',
    })

  if (error) throw error
  return invite.trip_id
}

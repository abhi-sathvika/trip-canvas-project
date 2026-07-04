'use server'

import { createInviteToken, acceptInvite } from '@/lib/db/invites'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export async function createInviteLinkAction(tripId: string): Promise<string> {
  const token = await createInviteToken(tripId)
  const headersList = await headers()
  const origin = headersList.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  return `${origin}/invite/${token}`
}

export async function acceptInviteAction(token: string): Promise<string> {
  const tripId = await acceptInvite(token)
  revalidatePath('/dashboard')
  return tripId
}

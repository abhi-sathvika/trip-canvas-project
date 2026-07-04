'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createTrip, deleteTrip } from '@/lib/db/trips'

export async function createTripAction(formData: FormData) {
  const name = (formData.get('name') as string)?.trim()
  if (!name) throw new Error('Trip name is required')

  const trip = await createTrip(name)
  revalidatePath('/dashboard')
  redirect(`/trip/${trip.id}`)
}

export async function deleteTripAction(tripId: string) {
  await deleteTrip(tripId)
  revalidatePath('/dashboard')
}

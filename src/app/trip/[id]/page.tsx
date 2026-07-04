import { requireUser } from '@/lib/auth/getSession'
import { getTrip } from '@/lib/db/trips'
import { getWidgets } from '@/lib/db/widgets'
import { notFound, redirect } from 'next/navigation'
import TripCanvasShell from './_components/TripCanvasShell'

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()

  const trip = await getTrip(id)
  if (!trip) notFound()

  const isMember = trip.trip_members.some((m) => m.user_id === user.id)
  if (!isMember) redirect('/dashboard')

  const initialWidgets = await getWidgets(id)

  return (
    <TripCanvasShell
      trip={trip}
      initialWidgets={initialWidgets}
      currentUserId={user.id}
    />
  )
}

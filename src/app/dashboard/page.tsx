import { requireUser } from '@/lib/auth/getSession'
import { getMyTrips } from '@/lib/db/trips'
import { createTripAction, deleteTripAction } from '@/actions/trips'
import { signOut } from '@/actions/auth'
import Link from 'next/link'

export default async function DashboardPage() {
  const user = await requireUser()
  const trips = await getMyTrips()

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Nav */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🗺️</span>
            <span className="font-semibold text-gray-800">TripCanvas</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">
              {user.email}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
            <p className="text-gray-500 text-sm mt-1">
              {trips.length === 0 ? 'No trips yet — create one below' : `${trips.length} trip${trips.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {/* Create trip form */}
          <form action={createTripAction} className="flex gap-2">
            <input
              name="name"
              required
              placeholder="Trip name..."
              className="text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 w-44"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
            >
              + New Trip
            </button>
          </form>
        </div>

        {trips.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">✈️</div>
            <p className="text-gray-500 text-lg">Start planning your next adventure</p>
            <p className="text-gray-400 text-sm mt-2">Create a trip above to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trips.map((trip) => {
              const isOwner = trip.created_by === user.id
              const memberCount = trip.trip_members?.length ?? 0

              return (
                <div
                  key={trip.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group"
                >
                  <Link href={`/trip/${trip.id}`} className="block p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-2xl">🗺️</div>
                      {isOwner && (
                        <span className="text-[10px] font-medium text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
                          Owner
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {trip.name}
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      {memberCount} member{memberCount === 1 ? '' : 's'} ·{' '}
                      {new Date(trip.created_at).toLocaleDateString()}
                    </p>
                  </Link>

                  {isOwner && (
                    <div className="px-5 pb-4">
                      <form
                        action={async () => {
                          'use server'
                          await deleteTripAction(trip.id)
                        }}
                      >
                        <button
                          type="submit"
                          className="text-xs text-gray-300 hover:text-red-400 transition-colors"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

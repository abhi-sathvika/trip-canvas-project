import { createClient } from '@/lib/supabase/server'
import { acceptInviteAction } from '@/actions/invites'
import { redirect } from 'next/navigation'

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/invite/${token}`)
  }

  try {
    const tripId = await acceptInviteAction(token)
    redirect(`/trip/${tripId}`)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid invite'
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-sm w-full mx-4 text-center">
          <div className="text-4xl mb-4">🚫</div>
          <h1 className="text-lg font-semibold text-gray-800 mb-2">Invite Error</h1>
          <p className="text-sm text-gray-500 mb-6">{message}</p>
          <a
            href="/dashboard"
            className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    )
  }
}

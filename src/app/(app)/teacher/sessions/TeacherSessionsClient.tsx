'use client'

import { useState } from 'react'
import Link from 'next/link'
import { launchSession, cancelSession } from '@/app/actions/liveSession'
import { useRouter } from 'next/navigation'

export default function TeacherSessionsClient({ sessions }: { sessions: any[] }) {
  const router = useRouter()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleLaunch = async (id: string) => {
    setLoadingId(id)
    try {
      await launchSession(id)
      router.refresh()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoadingId(null)
    }
  }

  const handleCancel = async (id: string) => {
    const reason = prompt("Enter cancellation reason:")
    if (!reason) return
    setLoadingId(id)
    try {
      await cancelSession(id, reason)
      router.refresh()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoadingId(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'scheduled': return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">Scheduled</span>
      case 'live': return <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold animate-pulse">Live</span>
      case 'ended': return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-semibold">Ended</span>
      case 'cancelled': return <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-semibold">Cancelled</span>
      default: return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Live Sessions</h1>
        <Link href="/teacher/sessions/create" className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
          Create Session
        </Link>
      </div>

      <div className="bg-card text-card-foreground rounded-lg border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted text-muted-foreground border-b">
              <tr>
                <th className="px-6 py-3 font-semibold">Title</th>
                <th className="px-6 py-3 font-semibold">Course</th>
                <th className="px-6 py-3 font-semibold">Date & Time</th>
                <th className="px-6 py-3 font-semibold">Duration</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sessions.map((session) => {
                const scheduledTime = new Date(session.scheduledAt).getTime()
                const tenMins = 10 * 60 * 1000
                const canLaunch = session.status === 'scheduled' && (scheduledTime - Date.now() <= tenMins)

                return (
                  <tr key={session._id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{session.title}</td>
                    <td className="px-6 py-4">{session.courseTitle}</td>
                    <td className="px-6 py-4">{new Date(session.scheduledAt).toLocaleString()}</td>
                    <td className="px-6 py-4">{session.duration} min</td>
                    <td className="px-6 py-4">{getStatusBadge(session.status)}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link href={`/teacher/sessions/${session._id}`} className="text-sm font-medium text-blue-600 hover:underline">
                        View
                      </Link>
                      {session.status === 'scheduled' && (
                        <>
                          <button
                            onClick={() => handleLaunch(session._id)}
                            disabled={!canLaunch || loadingId === session._id}
                            className={`text-sm font-medium ${canLaunch ? 'text-green-600 hover:underline' : 'text-gray-400 cursor-not-allowed'}`}
                          >
                            Launch
                          </button>
                          <button
                            onClick={() => handleCancel(session._id)}
                            disabled={loadingId === session._id}
                            className="text-sm font-medium text-red-600 hover:underline"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                )
              })}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    No sessions found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

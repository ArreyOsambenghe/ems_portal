'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import SessionCountdown from '@/components/SessionCountdown'
import JitsiRoom from '@/components/JitsiRoom'
import { launchSession, endSession } from '@/app/actions/liveSession'

export default function SessionDetailClient({ session, attendances, userName }: { session: any, attendances: any[], userName: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  if (!session) return <div>Session not found</div>

  const scheduledTime = new Date(session.scheduledAt).getTime()
  const tenMins = 10 * 60 * 1000
  const canLaunch = session.status === 'scheduled' && (scheduledTime - Date.now() <= tenMins)

  const handleLaunch = async () => {
    setLoading(true)
    try {
      await launchSession(session._id)
      router.refresh()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEnd = async () => {
    if (!confirm('Are you sure you want to end this class?')) return
    setLoading(true)
    try {
      await endSession(session._id)
      router.refresh()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'scheduled': return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">Scheduled</span>
      case 'live': return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold animate-pulse">Live Now</span>
      case 'ended': return <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-semibold">Ended</span>
      case 'cancelled': return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">Cancelled</span>
      default: return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/teacher/sessions" className="text-muted-foreground hover:text-foreground">
          &larr; Back to Sessions
        </Link>
      </div>

      <div className="bg-card text-card-foreground border rounded-lg shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold">{session.title}</h1>
            {getStatusBadge(session.status)}
          </div>
          <p className="text-muted-foreground">{session.courseTitle}</p>
          <div className="text-sm mt-2 text-gray-500">
            <p>Scheduled: {new Date(session.scheduledAt).toLocaleString()}</p>
            <p>Duration: {session.duration} minutes</p>
          </div>
        </div>
        
        {session.status === 'scheduled' && (
          <div className="text-right">
            {!canLaunch && <SessionCountdown scheduledAt={session.scheduledAt} onZero={() => router.refresh()} />}
            <button
              onClick={handleLaunch}
              disabled={!canLaunch || loading}
              className="mt-2 bg-primary text-primary-foreground px-6 py-2 rounded-md hover:bg-primary/90 disabled:opacity-50"
            >
              {loading ? 'Launching...' : 'Launch Class'}
            </button>
            {!canLaunch && <p className="text-xs text-muted-foreground mt-1">Available 10 mins before start</p>}
          </div>
        )}

        {session.status === 'live' && (
          <button
            onClick={handleEnd}
            disabled={loading}
            className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? 'Ending...' : 'End Class'}
          </button>
        )}
      </div>

      {session.status === 'live' && (
        <div className="mt-6">
          <JitsiRoom roomName={session.roomName} displayName={userName} onEnd={handleEnd} isTeacher={true} />
        </div>
      )}

      {session.status === 'ended' && (
        <div className="bg-card text-card-foreground border rounded-lg shadow-sm overflow-hidden mt-6">
          <div className="px-6 py-4 border-b bg-muted/50">
            <h2 className="text-lg font-semibold">Attendance Log</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground border-b">
                <tr>
                  <th className="px-6 py-3 font-semibold">Student Name</th>
                  <th className="px-6 py-3 font-semibold">Joined At</th>
                  <th className="px-6 py-3 font-semibold">Left At</th>
                  <th className="px-6 py-3 font-semibold text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {attendances.map((record) => (
                  <tr key={record._id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{record.studentName}</td>
                    <td className="px-6 py-4">{new Date(record.joinedAt).toLocaleTimeString()}</td>
                    <td className="px-6 py-4">{record.leftAt ? new Date(record.leftAt).toLocaleTimeString() : 'N/A'}</td>
                    <td className="px-6 py-4 text-right">{record.duration ? `${record.duration} min` : 'N/A'}</td>
                  </tr>
                ))}
                {attendances.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {session.status === 'cancelled' && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-md">
          <h3 className="font-semibold mb-1">Class Cancelled</h3>
          <p className="text-sm">Reason: {session.cancelReason || 'No reason provided.'}</p>
        </div>
      )}
    </div>
  )
}

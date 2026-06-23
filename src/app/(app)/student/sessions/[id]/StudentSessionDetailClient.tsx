'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import SessionCountdown from '@/components/SessionCountdown'
import JitsiRoom from '@/components/JitsiRoom'
import { recordAttendance, leaveSession } from '@/app/actions/liveSession'

export default function StudentSessionDetailClient({ session, userName }: { session: any, userName: string }) {
  const router = useRouter()
  const [joined, setJoined] = useState(false)
  const [attendanceId, setAttendanceId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    return () => {
      if (joined && attendanceId) {
        leaveSession(attendanceId).catch(console.error)
      }
    }
  }, [joined, attendanceId])

  if (!session) return <div>Session not found</div>

  const handleJoin = async () => {
    setLoading(true)
    try {
      const attId = await recordAttendance(session._id)
      setAttendanceId(attId)
      setJoined(true)
    } catch (error: any) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLeave = async () => {
    if (attendanceId) {
      await leaveSession(attendanceId)
    }
    router.push('/student/sessions')
  }

  if (joined) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center bg-card p-4 rounded-lg shadow-sm border">
          <div>
            <h2 className="font-bold text-lg">{session.title}</h2>
            <p className="text-sm text-muted-foreground">{session.teacherName}</p>
          </div>
          <button
            onClick={handleLeave}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors"
          >
            Leave Class
          </button>
        </div>
        <JitsiRoom roomName={session.roomName} displayName={userName} onEnd={handleLeave} isTeacher={false} />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/student/sessions" className="text-muted-foreground hover:text-foreground inline-block">
        &larr; Back to Sessions
      </Link>

      <div className="bg-card text-card-foreground border rounded-lg shadow-sm p-8 text-center space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{session.title}</h1>
          <p className="text-lg text-muted-foreground">{session.courseTitle}</p>
          <p className="text-muted-foreground mt-1">Instructor: {session.teacherName}</p>
        </div>

        <div className="py-6 border-y border-border">
          {session.status === 'scheduled' && (
            <div className="space-y-4">
              <SessionCountdown scheduledAt={session.scheduledAt} onZero={() => router.refresh()} />
              <p className="text-sm text-muted-foreground">
                The "Join Class" button will appear when the teacher starts the session.
              </p>
            </div>
          )}

          {session.status === 'live' && (
            <div className="space-y-4">
              <div className="text-green-600 font-bold text-xl animate-pulse">Class is Live!</div>
              <button
                onClick={handleJoin}
                disabled={loading}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-md font-semibold text-lg transition-colors w-full sm:w-auto"
              >
                {loading ? 'Joining...' : 'Join Class'}
              </button>
            </div>
          )}

          {session.status === 'ended' && (
            <div className="text-gray-600 font-medium text-lg">
              This class has ended.
            </div>
          )}

          {session.status === 'cancelled' && (
            <div className="text-red-600 font-medium text-lg">
              This class was cancelled.
            </div>
          )}
        </div>
        
        <div className="text-sm text-muted-foreground text-left grid grid-cols-2 gap-4">
          <div>
            <span className="block font-semibold text-foreground">Scheduled Date</span>
            {new Date(session.scheduledAt).toLocaleDateString()}
          </div>
          <div>
            <span className="block font-semibold text-foreground">Scheduled Time</span>
            {new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div>
            <span className="block font-semibold text-foreground">Duration</span>
            {session.duration} minutes
          </div>
          <div>
            <span className="block font-semibold text-foreground">Status</span>
            <span className="capitalize">{session.status}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

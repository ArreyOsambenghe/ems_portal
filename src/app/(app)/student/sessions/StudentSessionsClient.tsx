'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function StudentSessionsClient({ sessions }: { sessions: any[] }) {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'live' | 'past'>('upcoming')

  const upcoming = sessions.filter(s => s.status === 'scheduled')
  const live = sessions.filter(s => s.status === 'live')
  const past = sessions.filter(s => s.status === 'ended' || s.status === 'cancelled')

  const displayedSessions = activeTab === 'upcoming' ? upcoming : activeTab === 'live' ? live : past

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Classes</h1>
      </div>

      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          {(['upcoming', 'live', 'past'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                ${activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                }
              `}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === 'live' && live.length > 0 && (
                <span className="ml-2 bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs animate-pulse">
                  {live.length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedSessions.map((session) => (
          <div key={session._id} className="bg-card text-card-foreground border rounded-lg shadow-sm p-6 flex flex-col">
            <div className="flex-1">
              <div className="text-sm font-medium text-blue-600 mb-1">{session.courseTitle}</div>
              <h3 className="text-lg font-bold mb-2">{session.title}</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Teacher: {session.teacherName}</p>
                <p>Date: {new Date(session.scheduledAt).toLocaleDateString()}</p>
                <p>Time: {new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({session.duration} min)</p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-border flex justify-between items-center">
              {session.status === 'live' ? (
                <Link
                  href={`/student/sessions/${session._id}`}
                  className="w-full bg-green-600 hover:bg-green-700 text-white text-center py-2 rounded-md font-medium transition-colors animate-pulse"
                >
                  Join Now
                </Link>
              ) : session.status === 'scheduled' ? (
                <Link
                  href={`/student/sessions/${session._id}`}
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 text-center py-2 rounded-md font-medium transition-colors"
                >
                  View Details
                </Link>
              ) : (
                <div className="w-full text-center py-2 text-muted-foreground text-sm font-medium">
                  {session.status === 'cancelled' ? 'Cancelled' : 'Ended'}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {displayedSessions.length === 0 && (
        <div className="text-center py-12 text-muted-foreground bg-card border rounded-lg">
          No {activeTab} sessions found.
        </div>
      )}
    </div>
  )
}

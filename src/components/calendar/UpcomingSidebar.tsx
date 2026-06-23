'use client'

import { CalendarEvent } from '@/lib/calendarUtils'
import { format, isFuture, isToday } from 'date-fns'
import Link from 'next/link'

export function UpcomingSidebar({ events, role }: { events: CalendarEvent[], role: 'student' | 'teacher' | 'admin' }) {
  const upcomingEvents = events
    .filter(e => isFuture(e.start) || isToday(e.start))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 5)

  if (upcomingEvents.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4">
        <h3 className="font-bold text-lg mb-4">Upcoming Events</h3>
        <p className="text-muted-foreground text-sm">No upcoming events.</p>
      </div>
    )
  }

  const getActionLink = (event: CalendarEvent) => {
    if (role === 'student') {
      if (event.type === 'exam') return `/${role}/exams/${event.id}/take`
      if (event.type === 'assignment') return `/${role}/assignments/${event.id}`
      if (event.type === 'session') return `/${role}/sessions/${event.id}`
    } else {
      if (event.type === 'exam') return `/${role}/exams/${event.id}`
      if (event.type === 'assignment') return `/${role}/assignments/${event.id}`
      if (event.type === 'session') return `/${role}/sessions/${event.id}`
    }
    return null
  }

  const getActionText = (event: CalendarEvent) => {
    if (role === 'student') {
      if (event.type === 'exam') return 'Take Exam (EN/FR)'
      if (event.type === 'assignment') return 'Submit (EN/FR)'
      if (event.type === 'session') return 'Join Class (EN/FR)'
    } else {
      return 'View Details (EN/FR)'
    }
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 h-full">
      <h3 className="font-bold text-lg mb-4">Upcoming Events</h3>
      <div className="space-y-4">
        {upcomingEvents.map(event => {
          const actionLink = getActionLink(event)
          const actionText = getActionText(event)

          return (
            <div key={event.id} className="relative pl-4 py-1 border-l-4" style={{ borderColor: event.color }}>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                {event.type}
              </div>
              <div className="font-medium text-sm leading-tight mb-1">{event.title}</div>
              {event.resource.courseCode && (
                <div className="text-xs text-blue-600 dark:text-blue-400 mb-1">{event.resource.courseCode}</div>
              )}
              <div className="text-xs text-muted-foreground mb-2">
                {format(event.start, 'MMM d, h:mm a')}
              </div>
              {actionLink && actionText && event.type !== 'academic' && (
                <Link href={actionLink} className="inline-block text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 px-2 py-1 rounded">
                  {actionText}
                </Link>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

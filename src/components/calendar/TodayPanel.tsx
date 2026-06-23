'use client'

import { CalendarEvent } from '@/lib/calendarUtils'
import { isToday, format } from 'date-fns'
import Link from 'next/link'

export function TodayPanel({ events, role }: { events: CalendarEvent[], role: 'student' | 'teacher' | 'admin' }) {
  const todayEvents = events
    .filter(e => isToday(e.start))
    .sort((a, b) => a.start.getTime() - b.start.getTime())

  const numExams = todayEvents.filter(e => e.type === 'exam').length
  const numSessions = todayEvents.filter(e => e.type === 'session').length
  const numAssignments = todayEvents.filter(e => e.type === 'assignment').length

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
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold">Today is {format(new Date(), 'EEEE, MMMM d')} <span className="text-sm font-normal text-muted-foreground">(WAT, UTC+1)</span></h2>
          <p className="text-muted-foreground text-sm mt-1">Here is a quick overview of your day.</p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <span className="px-3 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full text-xs font-medium">
            {numExams} Exams
          </span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-xs font-medium">
            {numSessions} Classes
          </span>
          <span className="px-3 py-1 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 rounded-full text-xs font-medium">
            {numAssignments} Deadlines
          </span>
        </div>
      </div>

      {todayEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {todayEvents.map(event => {
            const actionLink = getActionLink(event)
            const actionText = getActionText(event)

            return (
              <div key={event.id} className="border border-border rounded p-3 flex items-start gap-3">
                <div className="w-2 h-full rounded-full shrink-0" style={{ backgroundColor: event.color }} />
                <div className="flex-1">
                  <p className="font-semibold text-sm truncate" title={event.title}>{event.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-muted-foreground">{format(event.start, 'h:mm a')}</p>
                    {actionLink && actionText && event.type !== 'academic' && (
                      <Link href={actionLink} className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline">
                        {actionText}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">You have no events scheduled for today. Enjoy your day!</p>
      )}
    </div>
  )
}

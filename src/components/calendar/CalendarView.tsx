'use client'

import { useState } from 'react'
import { Calendar, dateFnsLocalizer, View, Views } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enUS } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { CalendarEvent } from '@/lib/calendarUtils'
import { EventDetailModal } from './EventDetailModal'

const locales = { 'en-US': enUS }

const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

type Props = {
  events: CalendarEvent[]
  role: 'student' | 'teacher' | 'admin'
}

export function CalendarView({ events, role }: Props) {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [currentView, setCurrentView] = useState<View>(role === 'student' ? Views.MONTH : Views.WEEK)
  const [currentDate, setCurrentDate] = useState(new Date())

  const eventPropGetter = (event: CalendarEvent) => {
    const isPastEvent = new Date() > event.end
    const isAttempted = event.resource.hasAttempted
    return {
      style: {
        backgroundColor: isAttempted ? '#6B7280' : event.color,
        border: 'none',
        borderRadius: '4px',
        color: 'white',
        opacity: (isPastEvent || isAttempted) ? 0.6 : 1,
        textDecoration: event.status === 'cancelled' ? 'line-through' : 'none',
      }
    }
  }

  const CustomEvent = ({ event }: { event: CalendarEvent }) => {
    const now = new Date()
    const diffMins = (event.start.getTime() - now.getTime()) / 60000
    const startsInLessThanHour = diffMins > 0 && diffMins <= 60
    const isAssignmentDueToday = event.type === 'assignment' && event.start.toDateString() === now.toDateString() && event.start > now

    return (
      <div className="flex items-center gap-1 overflow-hidden px-1 text-xs h-full">
        <span className="font-semibold truncate flex-1">{event.title}</span>
        <div className="flex gap-1 shrink-0">
          {startsInLessThanHour && event.type !== 'assignment' && !event.resource.hasAttempted && (
            <span className="w-2 h-2 rounded-full bg-yellow-400" title="Starting in < 1 hour" />
          )}
          {isAssignmentDueToday && !event.resource.hasAttempted && (
            <span className="bg-red-500 text-white text-[9px] px-1 rounded font-bold">DUE</span>
          )}
          {event.type === 'session' && event.status === 'live' && (
            <span className="bg-green-500 text-white text-[9px] px-1 rounded font-bold animate-pulse">LIVE</span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-4 flex flex-col" style={{ height: '700px' }}>
      {/* Mini Legend */}
      <div className="flex flex-wrap gap-4 mb-3 text-xs font-medium text-muted-foreground shrink-0">
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500" /> Exam</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500" /> Assignment</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500" /> Scheduled Class</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500" /> Live Class</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-gray-500" /> General/Ended</div>
      </div>

      {/* Calendar fills remaining space */}
      <div className="flex-1 min-h-0">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={currentView}
          onView={(v) => setCurrentView(v)}
          date={currentDate}
          onNavigate={(d) => setCurrentDate(d)}
          views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
          eventPropGetter={eventPropGetter}
          components={{ event: CustomEvent }}
          onSelectEvent={(e) => setSelectedEvent(e as CalendarEvent)}
          popup
          style={{ height: '100%' }}
        />
      </div>

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          role={role}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  )
}

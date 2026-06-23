import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { getTeacherCalendarEventsQuery } from '@/sanity/queries/calendar'
import { mapEventsToCalendar } from '@/lib/calendarUtils'
import { CalendarView } from '@/components/calendar/CalendarView'
import { TodayPanel } from '@/components/calendar/TodayPanel'
import { UpcomingSidebar } from '@/components/calendar/UpcomingSidebar'

export default async function TeacherCalendarPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const data = await client.fetch(getTeacherCalendarEventsQuery, { teacherId: userId })
  const calendarEvents = mapEventsToCalendar(data)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teacher Calendar</h1>
      
      <TodayPanel events={calendarEvents} role="teacher" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <CalendarView events={calendarEvents} role="teacher" />
        </div>
        <div className="lg:col-span-1">
          <UpcomingSidebar events={calendarEvents} role="teacher" />
        </div>
      </div>
    </div>
  )
}

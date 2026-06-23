import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { getStudentCalendarEventsQuery } from '@/sanity/queries/calendar'
import { mapEventsToCalendar } from '@/lib/calendarUtils'
import { CalendarView } from '@/components/calendar/CalendarView'
import { TodayPanel } from '@/components/calendar/TodayPanel'
import { UpcomingSidebar } from '@/components/calendar/UpcomingSidebar'

export default async function StudentCalendarPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const data = await client.fetch(getStudentCalendarEventsQuery, { studentId: userId })
  const calendarEvents = mapEventsToCalendar(data)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Student Calendar</h1>
      
      <TodayPanel events={calendarEvents} role="student" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <CalendarView events={calendarEvents} role="student" />
        </div>
        <div className="lg:col-span-1">
          <UpcomingSidebar events={calendarEvents} role="student" />
        </div>
      </div>
    </div>
  )
}

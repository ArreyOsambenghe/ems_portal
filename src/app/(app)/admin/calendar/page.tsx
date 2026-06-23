import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { getAdminCalendarEventsQuery } from '@/sanity/queries/calendar'
import { mapEventsToCalendar } from '@/lib/calendarUtils'
import { CalendarView } from '@/components/calendar/CalendarView'
import { TodayPanel } from '@/components/calendar/TodayPanel'
import { UpcomingSidebar } from '@/components/calendar/UpcomingSidebar'
import { AdminAddEventModal } from '@/components/calendar/AdminAddEventModal'

export default async function AdminCalendarPage() {
  const session = await getServerSession(authOptions)
  
  if ((session?.user as any)?.role !== 'admin') {
    return <div>Unauthorized</div>
  }

  const data = await client.fetch(getAdminCalendarEventsQuery)
  const calendarEvents = mapEventsToCalendar(data)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Calendar</h1>
        <AdminAddEventModal />
      </div>
      
      <TodayPanel events={calendarEvents} role="admin" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <CalendarView events={calendarEvents} role="admin" />
        </div>
        <div className="lg:col-span-1">
          <UpcomingSidebar events={calendarEvents} role="admin" />
        </div>
      </div>
    </div>
  )
}

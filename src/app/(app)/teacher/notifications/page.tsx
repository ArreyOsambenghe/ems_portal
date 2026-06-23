import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { NotificationsClient } from '@/components/notifications/NotificationsClient'
import { getAnnouncements } from '@/app/actions/announcements'

export default async function TeacherNotificationsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const [notifications, announcements] = await Promise.all([
    client.fetch(
      `*[_type == "notification" && user._ref == $userId] | order(createdAt desc)`,
      { userId }
    ),
    getAnnouncements('teacher'),
  ])

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Notifications</h1>
      <NotificationsClient
        initialNotifications={notifications}
        announcements={announcements}
        role="teacher"
      />
    </div>
  )
}

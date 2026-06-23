import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import TeacherSessionsClient from './TeacherSessionsClient'

export default async function TeacherSessionsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const sessions = await client.fetch(`
    *[_type == "liveSession" && teacher._ref == $userId] | order(scheduledAt desc) {
      _id, title, "courseTitle": course->title, scheduledAt, duration, status, meetingUrl
    }
  `, { userId })

  return <TeacherSessionsClient sessions={sessions || []} />
}

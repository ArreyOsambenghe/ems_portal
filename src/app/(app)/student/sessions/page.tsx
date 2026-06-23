import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import StudentSessionsClient from './StudentSessionsClient'

export default async function StudentSessionsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const sessions = await client.fetch(`
    *[_type == "liveSession" && course._ref in *[_type == "course" && $userId in enrolledStudents[]._ref]._id] | order(scheduledAt desc) {
      _id, title, "courseTitle": course->title, "teacherName": teacher->name, scheduledAt, duration, status
    }
  `, { userId })

  return <StudentSessionsClient sessions={sessions || []} />
}

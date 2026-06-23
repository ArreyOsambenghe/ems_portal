import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import SessionDetailClient from './SessionDetailClient'

export default async function TeacherSessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  const { id } = await params
  
  const liveSession = await client.fetch(`
    *[_type == "liveSession" && _id == $id][0] {
      ...,
      "courseTitle": course->title,
      "teacherName": teacher->name
    }
  `, { id })

  let attendances = []
  if (liveSession?.status === 'ended') {
    attendances = await client.fetch(`
      *[_type == "sessionAttendance" && session._ref == $id] | order(joinedAt asc) {
        _id, joinedAt, leftAt, duration, "studentName": student->name
      }
    `, { id })
  }

  return <SessionDetailClient session={liveSession} attendances={attendances} userName={(session?.user as any)?.name} />
}

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import StudentSessionDetailClient from './StudentSessionDetailClient'
import { redirect } from 'next/navigation'

export default async function StudentSessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const { id } = await params

  const isEnrolled = await client.fetch(`
    count(*[_type == "liveSession" && _id == $id && course._ref in *[_type == "course" && $userId in enrolledStudents[]._ref]._id]) > 0
  `, { id, userId })

  if (!isEnrolled) {
    redirect('/student/sessions')
  }

  const liveSession = await client.fetch(`
    *[_type == "liveSession" && _id == $id][0] {
      ...,
      "courseTitle": course->title,
      "teacherName": teacher->name
    }
  `, { id })

  return <StudentSessionDetailClient session={liveSession} userName={(session?.user as any)?.name || 'Student'} />
}

import { client } from '@/sanity/lib/client'
import { AdminTeacherRequestsClient } from './AdminTeacherRequestsClient'

export const dynamic = 'force-dynamic'

export default async function AdminTeacherRequestsPage() {
  const requests = await client.fetch(`
    *[_type == "courseTeacherRequest"] | order(requestedAt desc) {
      _id,
      status,
      requestedAt,
      teacher->{name, email},
      course->{title, assignedTeacher->{name}}
    }
  `)

  return <AdminTeacherRequestsClient requests={requests || []} />
}

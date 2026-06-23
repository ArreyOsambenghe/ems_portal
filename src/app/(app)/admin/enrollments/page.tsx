import { client } from '@/sanity/lib/client'
import { AdminEnrollmentsClient } from './AdminEnrollmentsClient'

export const dynamic = 'force-dynamic'

export default async function AdminEnrollmentsPage() {
  const enrollments = await client.fetch(`
    *[_type == "courseEnrollment"] | order(requestedAt desc) {
      _id,
      status,
      requestedAt,
      student->{name, email},
      course->{title}
    }
  `)

  return <AdminEnrollmentsClient enrollments={enrollments || []} />
}

import { client } from '@/sanity/lib/client'
import { AdminExamsClient } from './AdminExamsClient'

export default async function AdminExamsPage() {
  const exams = await client.fetch(`
    *[_type == "exam"] | order(scheduledAt desc) {
      _id, title, status, scheduledAt, 
      course->{title},
      createdBy->{name}
    }
  `)

  return <AdminExamsClient exams={exams} />
}

import { client } from '@/sanity/lib/client'
import { SubmitClient } from './SubmitClient'

export default async function SubmitAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const assignment = await client.fetch(`
    *[_type == "assignment" && _id == $id][0] {
      _id, title, dueDate, description, course->{title}
    }
  `, { id })

  if (!assignment) return <div>Assignment not found</div>

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Submit Assignment</h1>
      <SubmitClient assignment={assignment} />
    </div>
  )
}

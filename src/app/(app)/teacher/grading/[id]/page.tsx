import { client } from '@/sanity/lib/client'
import { GradingClient } from './GradingClient'

export default async function GradeSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const submission = await client.fetch(`
    *[_type == "submission" && _id == $id][0] {
      _id, submittedAt, "fileUrl": fileUrl.asset->url, student->{name}, assignment->{title}
    }
  `, { id })

  if (!submission) return <div>Submission not found</div>

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Grading</h1>
      <GradingClient submission={submission} />
    </div>
  )
}

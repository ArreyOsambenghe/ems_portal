import { client } from '@/sanity/lib/client'
import { AdminExamReviewClient } from './AdminExamReviewClient'

export default async function AdminExamReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]{
    ...,
    course->{title},
    createdBy->{name}
  }`, { id })

  const questions = await client.fetch(`*[_type == "question" && exam._ref == $id] | order(order asc)`, { id })

  if (!exam) return <div>Exam not found</div>

  return <AdminExamReviewClient exam={exam} questions={questions} />
}

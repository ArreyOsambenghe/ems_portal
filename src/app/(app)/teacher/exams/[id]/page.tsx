import { client } from '@/sanity/lib/client'
import { TeacherExamDetailClient } from './TeacherExamDetailClient'

export default async function TeacherExamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]{
    ...,
    course->{title}
  }`, { id })

  const questions = await client.fetch(`*[_type == "question" && exam._ref == $id] | order(order asc)`, { id })

  const attempts = await client.fetch(`*[_type == "examAttempt" && exam._ref == $id]{
    _id,
    status,
    student->{name},
    answers[]{
      ...,
      question->{_id, type, questionText, marks}
    }
  }`, { id })

  if (!exam) return <div>Exam not found</div>

  return <TeacherExamDetailClient exam={exam} questions={questions} attempts={attempts} />
}

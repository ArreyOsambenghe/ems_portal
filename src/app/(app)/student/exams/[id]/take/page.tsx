import { client } from '@/sanity/lib/client'
import { startExamAttempt } from '@/app/actions/exam'
import { TakeExamClient } from './TakeExamClient'
import { redirect } from 'next/navigation'

export default async function TakeExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    // Attempt to start the exam. Validations are inside the server action.
    const res = await startExamAttempt(id)
    
    if (res.success) {
      const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]`, { id })
      const questions = await client.fetch(`*[_type == "question" && exam._ref == $id] | order(order asc)`, { id })
      
      // Filter out the correct answers from MCQ before passing to the client component
      const safeQuestions = questions.map((q: any) => {
        if (q.type === 'mcq') {
          return {
            ...q,
            options: q.options.map((opt: any) => ({
              optionLabel: opt.optionLabel,
              optionText: opt.optionText
              // isCorrect is intentionally removed!
            }))
          }
        }
        return q
      })

      return <TakeExamClient exam={exam} questions={safeQuestions} attemptId={res.attemptId} />
    }
  } catch (error: any) {
    // If validations fail (already attempted, not time yet, etc)
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-red-600">Cannot Access Exam</h1>
        <p className="text-lg">{error.message}</p>
        <a href="/student/exams" className="text-blue-600 hover:underline block mt-4">Return to Exams</a>
      </div>
    )
  }
}

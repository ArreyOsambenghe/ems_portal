import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function ExamResultPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const { id } = await params

  const attempt = await client.fetch(`*[_type == "examAttempt" && exam._ref == $id && student._ref == $userId][0]{
    ...,
    exam->{title, totalMarks, passMark},
    answers[]{
      ...,
      question->{
        _id, type, questionText, marks, options
      }
    }
  }`, { id, userId })

  if (!attempt) {
    return <div>No attempt found for this exam.</div>
  }

  const isPendingGrading = attempt.status === 'submitted'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Exam Results: {attempt.exam.title}</h1>
        <Link href="/student/exams"><Button variant="outline">Back to Exams</Button></Link>
      </div>

      <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200">
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-1">Total Score</p>
              <div className="text-4xl font-bold text-blue-700 dark:text-blue-400">
                {attempt.totalScore} <span className="text-lg text-gray-500 font-normal">/ {attempt.exam.totalMarks}</span>
              </div>
            </div>
            <div className="text-right">
              {isPendingGrading ? (
                <div className="inline-flex items-center gap-2 text-yellow-600 bg-yellow-100 px-4 py-2 rounded-full font-medium">
                  <span className="w-2 h-2 rounded-full bg-yellow-600 animate-pulse"></span>
                  Pending Teacher Review (Essays)
                </div>
              ) : (
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-medium ${
                  attempt.totalScore >= attempt.exam.passMark 
                    ? 'text-green-700 bg-green-100' 
                    : 'text-red-700 bg-red-100'
                }`}>
                  {attempt.totalScore >= attempt.exam.passMark ? 'PASSED' : 'FAILED'}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6 mt-8">
        <h2 className="text-2xl font-semibold">Answer Review</h2>
        {attempt.answers.map((ans: any, i: number) => {
          const q = ans.question

          if (q.type === 'mcq') {
            const correctOpt = q.options.find((o: any) => o.isCorrect)
            const isCorrect = ans.selectedOption === correctOpt?.optionLabel

            return (
              <Card key={i} className={isCorrect ? 'border-green-200' : 'border-red-200'}>
                <CardHeader className={isCorrect ? 'bg-green-50 dark:bg-green-950/30' : 'bg-red-50 dark:bg-red-950/30'}>
                  <div className="flex justify-between">
                    <CardTitle className="text-lg">Q{i+1}: {q.questionText}</CardTitle>
                    <div className="font-bold">{ans.marksAwarded} / {q.marks}</div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-2">
                  <p><strong>Your Answer:</strong> {ans.selectedOption || 'None'}</p>
                  {!isCorrect && (
                    <p className="text-green-600 font-medium"><strong>Correct Answer:</strong> {correctOpt?.optionLabel}. {correctOpt?.optionText}</p>
                  )}
                </CardContent>
              </Card>
            )
          }

          if (q.type === 'essay') {
            const pending = ans.marksAwarded === null
            return (
              <Card key={i} className={pending ? 'border-yellow-200' : 'border-gray-200'}>
                <CardHeader className={pending ? 'bg-yellow-50 dark:bg-yellow-950/30' : 'bg-gray-50 dark:bg-gray-900'}>
                  <div className="flex justify-between">
                    <CardTitle className="text-lg">Q{i+1}: {q.questionText}</CardTitle>
                    <div className="font-bold">
                      {pending ? 'Pending' : `${ans.marksAwarded} / ${q.marks}`}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div>
                    <strong>Your Essay:</strong>
                    <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded border mt-2 whitespace-pre-wrap">
                      {ans.essayAnswer || 'No answer provided.'}
                    </div>
                  </div>
                  {!pending && ans.teacherFeedback && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded border-l-4 border-blue-500">
                      <strong>Teacher Feedback:</strong> {ans.teacherFeedback}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          }

          return null
        })}
      </div>
    </div>
  )
}

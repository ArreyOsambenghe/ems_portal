'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { gradeEssayAnswer } from '@/app/actions/exam'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function TeacherExamDetailClient({ exam, questions, attempts }: { exam: any, questions: any[], attempts: any[] }) {
  const router = useRouter()
  
  // Find ungraded essay answers
  const ungradedAnswers = attempts.flatMap(attempt => 
    attempt.answers
      .filter((ans: any) => ans.question?.type === 'essay' && ans.marksAwarded === null)
      .map((ans: any) => ({ ...ans, attemptId: attempt._id, studentName: attempt.student.name }))
  )

  const [gradingState, setGradingState] = useState<Record<string, { marks: number, feedback: string }>>({})

  const handleGrade = async (attemptId: string, questionId: string) => {
    const key = `${attemptId}-${questionId}`
    const data = gradingState[key]
    if (!data || data.marks === undefined) return toast.error('Enter marks')

    try {
      await gradeEssayAnswer(attemptId, questionId, data.marks, data.feedback || '')
      toast.success('Answer graded successfully')
      router.refresh()
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{exam.title}</h1>
          <p className="text-gray-500 mt-1">Course: {exam.course?.title}</p>
        </div>
        <div className="text-right">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
            exam.status === 'approved' ? 'bg-green-100 text-green-800' :
            exam.status === 'rejected' ? 'bg-red-100 text-red-800' :
            exam.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {exam.status.replace('_', ' ').toUpperCase()}
          </span>
          {exam.status === 'rejected' && (
            <p className="text-red-600 text-sm mt-2 max-w-xs">Reason: {exam.rejectionReason}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Questions ({questions.length})</h2>
          {questions.map((q, i) => (
            <Card key={q._id}>
              <CardHeader>
                <CardTitle className="text-lg">Q{i+1}: {q.questionText}</CardTitle>
                <div className="text-sm text-gray-500">Type: {q.type.toUpperCase()} | Marks: {q.marks}</div>
              </CardHeader>
              <CardContent>
                {q.type === 'mcq' && q.options && (
                  <ul className="space-y-2">
                    {q.options.map((opt: any, j: number) => (
                      <li key={j} className={`p-2 rounded ${opt.isCorrect ? 'bg-green-100 dark:bg-green-900 border-green-500 border' : 'bg-gray-50 dark:bg-gray-800'}`}>
                        <strong>{opt.optionLabel}.</strong> {opt.optionText} {opt.isCorrect && '(Correct)'}
                      </li>
                    ))}
                  </ul>
                )}
                {q.type === 'essay' && (
                  <p className="text-sm text-gray-600">Word Limit: {q.wordLimit}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Pending Essay Grading ({ungradedAnswers.length})</h2>
          {ungradedAnswers.length === 0 ? (
            <p className="text-gray-500">All caught up! No essays to grade.</p>
          ) : (
            ungradedAnswers.map((ans: any, i) => {
              const key = `${ans.attemptId}-${ans.question._id}`
              return (
                <Card key={i} className="border-yellow-400 border-2">
                  <CardHeader>
                    <CardTitle className="text-md">Student: {ans.studentName}</CardTitle>
                    <p className="text-sm text-gray-500">Question: {ans.question.questionText}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded border">
                      {ans.essayAnswer || <em className="text-gray-400">No answer provided</em>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Marks (out of {ans.question.marks})</label>
                        <input 
                          type="number" 
                          max={ans.question.marks}
                          className="w-full border p-2 rounded" 
                          onChange={e => setGradingState(prev => ({...prev, [key]: {...prev[key], marks: Number(e.target.value)}}))}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Feedback (Optional)</label>
                        <input 
                          type="text" 
                          className="w-full border p-2 rounded" 
                          onChange={e => setGradingState(prev => ({...prev, [key]: {...prev[key], feedback: e.target.value}}))}
                        />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end">
                    <Button onClick={() => handleGrade(ans.attemptId, ans.question._id)}>Submit Grade</Button>
                  </CardFooter>
                </Card>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

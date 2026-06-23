'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { approveExam, rejectExam } from '@/app/actions/exam'
import { toast } from 'sonner'

export function AdminExamReviewClient({ exam, questions }: { exam: any, questions: any[] }) {
  const router = useRouter()
  const [rejectMode, setRejectMode] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const handleApprove = async () => {
    try {
      await approveExam(exam._id)
      toast.success('Exam approved successfully')
      router.push('/admin/exams')
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error('Please enter a rejection reason')
    try {
      await rejectExam(exam._id, rejectReason)
      toast.success('Exam rejected')
      router.push('/admin/exams')
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{exam.title}</h1>
          <p className="text-gray-500 mt-1">Course: {exam.course?.title}</p>
          <p className="text-gray-500">Teacher: {exam.createdBy?.name}</p>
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
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Exam Configuration</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div><strong>Duration:</strong> {exam.duration} mins</div>
          <div><strong>Type:</strong> {exam.type}</div>
          <div><strong>Scheduled:</strong> {new Date(exam.scheduledAt).toLocaleString()}</div>
          <div><strong>Deadline:</strong> {new Date(exam.deadline).toLocaleString()}</div>
          <div><strong>Total Marks:</strong> {exam.totalMarks}</div>
          <div><strong>Pass Mark:</strong> {exam.passMark}</div>
        </CardContent>
      </Card>

      <div className="space-y-4">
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
                    <li key={j} className={`p-2 rounded ${opt.isCorrect ? 'bg-green-100 border-green-500 border dark:bg-green-900' : 'bg-gray-50 dark:bg-gray-800'}`}>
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

      {exam.status === 'pending_approval' && (
        <Card className="border-blue-500 border-2">
          <CardHeader><CardTitle>Admin Decision</CardTitle></CardHeader>
          <CardContent>
            {rejectMode ? (
              <div className="space-y-4">
                <label className="block text-sm font-medium">Rejection Reason</label>
                <textarea 
                  className="w-full border p-2 rounded" 
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="Explain why this exam is rejected..."
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setRejectMode(false)}>Cancel</Button>
                  <Button variant="destructive" onClick={handleReject}>Confirm Rejection</Button>
                </div>
              </div>
            ) : (
              <div className="flex justify-end gap-4">
                <Button variant="destructive" onClick={() => setRejectMode(true)}>Reject Exam</Button>
                <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleApprove}>Approve Exam</Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

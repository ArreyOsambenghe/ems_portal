'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { submitGrade } from '@/app/actions/grading'

export function GradingClient({ submission }: { submission: any }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const grade = Number(formData.get('grade'))
    const feedback = formData.get('feedback') as string
    
    try {
      await submitGrade(submission._id, grade, feedback)
      router.push('/teacher')
    } catch (err) {
      alert('Failed to submit grade')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Grade Submission</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6 space-y-2">
          <div><strong>Student:</strong> {submission.student?.name}</div>
          <div><strong>Assignment:</strong> {submission.assignment?.title}</div>
          <div><strong>Submitted At:</strong> {new Date(submission.submittedAt).toLocaleString()}</div>
          {submission.fileUrl && (
            <div>
              <strong>File:</strong>{' '}
              <a href={submission.fileUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">
                View Submission
              </a>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 border-t pt-6">
          <div>
            <Label>Grade (0-100)</Label>
            <Input type="number" required min="0" max="100" name="grade" />
          </div>
          <div>
            <Label>Feedback</Label>
            <textarea 
              name="feedback"
              className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700 h-32"
              placeholder="Great work on..."
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Grade'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

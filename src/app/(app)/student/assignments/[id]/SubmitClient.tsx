'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { submitAssignment } from '@/app/actions/submissions'

export function SubmitClient({ assignment }: { assignment: any }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    
    try {
      await submitAssignment(assignment._id, file)
      alert("Assignment submitted!")
      router.push('/student/assignments')
    } catch (err) {
      alert('Failed to submit assignment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>Submit: {assignment.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6 space-y-2 text-sm text-gray-600 dark:text-gray-300">
          <div><strong>Course:</strong> {assignment.course?.title}</div>
          <div><strong>Due Date:</strong> {new Date(assignment.dueDate).toLocaleString()}</div>
          <p className="mt-4">{assignment.description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 border-t pt-6">
          <div>
            <Label>Upload File</Label>
            <Input type="file" required name="file" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Uploading...' : 'Submit Assignment'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { requestToTeachCourse } from '@/app/actions/course'
import { toast } from 'sonner'
import Link from 'next/link'

export function TeacherCoursesClient({ courses, requests, userId }: { courses: any[], requests: any[], userId: string }) {
  const [loading, setLoading] = useState<string | null>(null)

  const getRequestStatus = (courseId: string) => {
    return requests.find(r => r.course._ref === courseId)?.status
  }

  const handleRequest = async (courseId: string) => {
    setLoading(courseId)
    try {
      await requestToTeachCourse(courseId)
      toast.success('Request sent!')
      window.location.reload()
    } catch (e: any) {
      toast.error(e.message)
      setLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Department Courses</h1>
      </div>
      <p className="text-gray-500">View courses in your department and request assignment.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c: any) => {
          const isAssigned = c.assignedTeacher?._ref === userId
          const status = getRequestStatus(c._id)
          
          return (
            <Card key={c._id} className="h-full flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{c.title}</CardTitle>
                  {isAssigned ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 font-semibold">ASSIGNED</span>
                  ) : status === 'pending' ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 font-semibold">PENDING</span>
                  ) : status === 'rejected' ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 font-semibold">REJECTED</span>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 font-semibold">NOT ASSIGNED</span>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  {c.enrolledStudents?.length || 0} Students Enrolled
                </div>
                {!isAssigned && c.assignedTeacher && (
                  <div className="text-xs text-gray-400 mt-1">
                    Currently assigned to: {c.assignedTeacher.name}
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">{c.description}</p>
                
                <div className="mt-4">
                  {isAssigned ? (
                    <div className="space-y-2">
                      <Link href={`/teacher/exams/create`} className="block">
                        <Button variant="outline" className="w-full border-blue-600 text-blue-600">Set Exam</Button>
                      </Link>
                    </div>
                  ) : (
                    <Button 
                      className="w-full" 
                      onClick={() => handleRequest(c._id)}
                      disabled={status === 'pending' || loading === c._id}
                      variant={status === 'pending' ? "secondary" : "default"}
                    >
                      {loading === c._id ? 'Requesting...' : status === 'pending' ? 'Request Pending' : 'Request to Teach'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
        {courses.length === 0 && (
          <p className="text-gray-500">No courses available in your department.</p>
        )}
      </div>
    </div>
  )
}

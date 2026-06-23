'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { requestEnrollment } from '@/app/actions/course'
import { toast } from 'sonner'
import Link from 'next/link'

export function StudentCoursesClient({ courses, enrollments, userId }: { courses: any[], enrollments: any[], userId: string }) {
  const [loading, setLoading] = useState<string | null>(null)

  const getEnrollmentStatus = (courseId: string) => {
    return enrollments.find(e => e.course._ref === courseId)?.status
  }

  const handleEnroll = async (courseId: string) => {
    setLoading(courseId)
    try {
      await requestEnrollment(courseId)
      toast.success('Enrollment request sent!')
      // Refreshing the page to get updated status
      window.location.reload()
    } catch (e: any) {
      toast.error(e.message)
      setLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Department Courses</h1>
      <p className="text-gray-500">You must request enrollment and be approved to access course materials.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((c: any) => {
          const status = getEnrollmentStatus(c._id)
          const isEnrolled = c.enrolledStudents?.some((s: any) => s._ref === userId)
          
          return (
            <Card key={c._id} className="h-full flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{c.title}</CardTitle>
                  {isEnrolled ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 font-semibold">ENROLLED</span>
                  ) : status === 'pending' ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 font-semibold">PENDING</span>
                  ) : status === 'rejected' ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 font-semibold">REJECTED</span>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 font-semibold">NOT ENROLLED</span>
                  )}
                </div>
                <div className="text-sm text-gray-500">Instructor: {c.teacher}</div>
              </CardHeader>
              
              <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-300">{c.description}</p>
                
                <div className="mt-4">
                  {isEnrolled ? (
                    <div className="space-y-2 border-t pt-4">
                      <h4 className="font-semibold text-sm">Materials Available</h4>
                      <p className="text-xs text-gray-500">You have full access to this course.</p>
                      {/* Placeholder for link to course details if it existed */}
                      {/* <Link href={`/student/courses/${c._id}`}><Button variant="outline" className="w-full">View Course</Button></Link> */}
                    </div>
                  ) : (
                    <Button 
                      className="w-full" 
                      onClick={() => handleEnroll(c._id)}
                      disabled={status === 'pending' || loading === c._id}
                      variant={status === 'pending' ? "secondary" : "default"}
                    >
                      {loading === c._id ? 'Requesting...' : status === 'pending' ? 'Request Pending' : 'Request Enrollment'}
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

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function StudentExamsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  // Fetch approved exams where the student is strictly enrolled in the course
  const exams = await client.fetch(`
    *[_type == "exam" && status == "approved" && course._ref in *[_type == "course" && $userId in enrolledStudents[]._ref]._id] | order(scheduledAt asc) {
      _id, title, duration, scheduledAt, deadline,
      course->{title}
    }
  `, { userId })

  // Fetch student's attempts to know which are already taken
  const attempts = await client.fetch(`
    *[_type == "examAttempt" && student._ref == $userId] {
      _id, "examId": exam._ref, status
    }
  `, { userId })

  const attemptMap = attempts.reduce((acc: any, attempt: any) => {
    acc[attempt.examId] = attempt.status
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Available Exams / Examens Disponibles</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam: any) => {
          const now = new Date()
          const start = new Date(exam.scheduledAt)
          const deadline = new Date(exam.deadline)
          
          let statusText = ''
          let isAvailable = false

          if (attemptMap[exam._id]) {
            statusText = `Attempt ${attemptMap[exam._id].replace('_', ' ')}`
          } else if (now < start) {
            statusText = 'Upcoming'
          } else if (now > deadline) {
            statusText = 'Closed'
          } else {
            statusText = 'Available'
            isAvailable = true
          }

          return (
            <Card key={exam._id} className="h-full flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{exam.title}</CardTitle>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isAvailable ? 'bg-green-100 text-green-800' :
                    attemptMap[exam._id] ? 'bg-blue-100 text-blue-800' :
                    statusText === 'Upcoming' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {statusText.toUpperCase()}
                  </span>
                </div>
                <div className="text-sm text-gray-500">{exam.course?.title}</div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
                <div className="text-sm space-y-1 text-gray-600 dark:text-gray-300">
                  <p><strong>Duration:</strong> {exam.duration} mins</p>
                  <p><strong>Opens:</strong> {start.toLocaleString()}</p>
                  <p><strong>Closes:</strong> {deadline.toLocaleString()}</p>
                </div>
                
                {attemptMap[exam._id] ? (
                  <Link href={`/student/exams/${exam._id}/result`} className="block mt-4">
                    <Button variant="outline" className="w-full">View Results</Button>
                  </Link>
                ) : isAvailable ? (
                  <Link href={`/student/exams/${exam._id}/take`} className="block mt-4">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">Take Exam</Button>
                  </Link>
                ) : (
                  <Button disabled className="w-full mt-4">Not Available</Button>
                )}
              </CardContent>
            </Card>
          )
        })}
        {exams.length === 0 && (
          <p className="text-gray-500">You have no upcoming or available exams.</p>
        )}
      </div>
    </div>
  )
}

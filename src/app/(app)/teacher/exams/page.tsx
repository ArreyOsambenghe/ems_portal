import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function TeacherExamsList() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const exams = await client.fetch(`
    *[_type == "exam" && createdBy._ref == $userId] | order(scheduledAt desc) {
      _id, title, status, scheduledAt, course->{title}
    }
  `, { userId })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Exams / Mes Examens</h1>
        <Link href="/teacher/exams/create">
          <Button>Create New Exam / Créer un Examen</Button>
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam: any) => (
          <Card key={exam._id} className="h-full flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl">{exam.title}</CardTitle>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  exam.status === 'approved' ? 'bg-green-100 text-green-800' :
                  exam.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  exam.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {exam.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="text-sm text-gray-500">{exam.course?.title}</div>
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Scheduled: {new Date(exam.scheduledAt).toLocaleString()}
              </p>
              
              <Link href={`/teacher/exams/${exam._id}`} className="block mt-4">
                <Button variant="outline" className="w-full">View Details</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
        {exams.length === 0 && (
          <p className="text-gray-500">You have not created any exams yet.</p>
        )}
      </div>
    </div>
  )
}

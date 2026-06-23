import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export default async function TeacherGradingList() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const pendingSubmissions = await client.fetch(`
    *[_type == "submission" && status == "pending" && assignment->course._ref in *[_type == "course" && assignedTeacher._ref == $userId]._id] | order(submittedAt desc) {
      _id, submittedAt, assignment->{title}, student->{name}
    }
  `, { userId })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Needs Grading</h1>
      <Card>
        <CardContent className="pt-6">
          {pendingSubmissions.length === 0 ? (
            <p className="text-gray-500">No pending submissions to grade.</p>
          ) : (
            <ul className="space-y-4">
              {pendingSubmissions.map((s: any) => (
                <li key={s._id} className="flex justify-between items-center border-b pb-2 last:border-0 dark:border-gray-800">
                  <div>
                    <div className="font-medium">{s.student?.name}</div>
                    <div className="text-sm text-gray-500">{s.assignment?.title}</div>
                  </div>
                  <Link href={`/teacher/grading/${s._id}`} className="text-blue-600 hover:underline">
                    Grade
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

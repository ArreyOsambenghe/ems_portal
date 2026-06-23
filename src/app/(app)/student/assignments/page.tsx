import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export default async function StudentAssignmentsList() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const assignments = await client.fetch(`
    *[_type == "assignment" && course._ref in *[_type == "course" && $userId in enrolledStudents[]._ref]._id] | order(dueDate asc) {
      _id, title, dueDate, course->{title}
    }
  `, { userId })

  const submissions = await client.fetch(`
    *[_type == "submission" && student._ref == $userId] {
      assignment, status, grade
    }
  `, { userId })

  const getStatus = (assignmentId: string) => {
    const sub = submissions.find((s: any) => s.assignment?._ref === assignmentId)
    if (!sub) return { label: 'Pending', color: 'text-red-500' }
    if (sub.status === 'graded') return { label: `Graded: ${sub.grade}%`, color: 'text-green-500' }
    return { label: 'Submitted', color: 'text-blue-500' }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assignments</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((a: any) => {
          const status = getStatus(a._id)
          return (
            <Card key={a._id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{a.title}</CardTitle>
                <div className="text-sm text-gray-500">{a.course?.title}</div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm">
                  <strong>Due:</strong> {new Date(a.dueDate).toLocaleDateString()}
                </div>
                <div className={`text-sm font-semibold ${status.color}`}>
                  {status.label}
                </div>
                {status.label === 'Pending' && (
                  <Link href={`/student/assignments/${a._id}`} className="block text-center bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                    Submit Work
                  </Link>
                )}
              </CardContent>
            </Card>
          )
        })}
        {assignments.length === 0 && (
          <p className="text-gray-500">No assignments available.</p>
        )}
      </div>
    </div>
  )
}

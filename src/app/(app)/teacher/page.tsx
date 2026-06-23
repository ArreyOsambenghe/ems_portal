import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { client } from '@/sanity/lib/client'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { BookOpen, Calendar, Bell, Users } from 'lucide-react'

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions)
  const user = session?.user as any

  // Fetch courses assigned to the teacher
  const courses = await client.fetch(`
    *[_type == "course" && assignedTeacher._ref == $userId] | order(createdAt desc)[0...5] {
      _id, title, enrolledStudents
    }
  `, { userId: user?.id })

  // Fetch pending submissions to grade
  const pendingSubmissions = await client.fetch(`
    *[_type == "submission" && status == "pending" && assignment->course._ref in *[_type == "course" && assignedTeacher._ref == $userId]._id] | order(submittedAt desc)[0...5] {
      _id, submittedAt, assignment->{title}, student->{name}
    }
  `, { userId: user?.id })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { name: 'My Courses', href: '/teacher/courses', icon: BookOpen, color: 'bg-blue-100 text-blue-600' },
          { name: 'Grade Assignments', href: '/teacher/grading', icon: Users, color: 'bg-green-100 text-green-600' },
          { name: 'Calendar', href: '/teacher/calendar', icon: Calendar, color: 'bg-purple-100 text-purple-600' },
          { name: 'Notifications', href: '/teacher/notifications', icon: Bell, color: 'bg-orange-100 text-orange-600' },
        ].map(link => (
          <Link key={link.name} href={link.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-full ${link.color}`}>
                  <link.icon size={24} />
                </div>
                <div className="font-semibold">{link.name}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>My Courses</CardTitle>
          </CardHeader>
          <CardContent>
            {courses.length === 0 ? (
              <div className="text-gray-500">No assigned courses.</div>
            ) : (
              <ul className="space-y-4">
                {courses.map((c: any) => (
                  <li key={c._id} className="flex justify-between items-center border-b pb-2 last:border-0 dark:border-gray-800">
                    <div className="font-medium">{c.title}</div>
                    <div className="text-sm text-gray-500">{c.enrolledStudents?.length || 0} Students</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Needs Grading</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingSubmissions.length === 0 ? (
              <div className="text-gray-500">All caught up! No pending submissions.</div>
            ) : (
              <ul className="space-y-4">
                {pendingSubmissions.map((s: any) => (
                  <li key={s._id} className="flex justify-between items-center border-b pb-2 last:border-0 dark:border-gray-800">
                    <div>
                      <div className="font-medium">{s.student?.name}</div>
                      <div className="text-sm text-gray-500">{s.assignment?.title}</div>
                    </div>
                    <Link href={`/teacher/grading/${s._id}`} className="text-blue-500 hover:underline text-sm font-medium">
                      Grade
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

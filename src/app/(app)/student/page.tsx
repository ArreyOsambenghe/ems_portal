import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { client } from '@/sanity/lib/client'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { BookOpen, Calendar, Bell, FileText } from 'lucide-react'

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions)
  const user = session?.user as any

  // Fetch announcements
  const announcements = await client.fetch(`
    *[_type == "announcement" && targetRole in ["all", "student"] && publishedAt <= now()] | order(publishedAt desc)[0...3] {
      _id, title, publishedAt, body
    }
  `)

  // Fetch upcoming assignments
  const assignments = await client.fetch(`
    *[_type == "assignment" && dueDate > now() && course._ref in *[_type == "course" && $userId in enrolledStudents[]._ref]._id] | order(dueDate asc)[0...5] {
      _id, title, dueDate, course->{title}
    }
  `, { userId: user?.id })

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { name: 'My Courses', href: '/student/courses', icon: BookOpen, color: 'bg-blue-100 text-blue-600' },
          { name: 'Assignments', href: '/student/assignments', icon: FileText, color: 'bg-green-100 text-green-600' },
          { name: 'Calendar', href: '/student/calendar', icon: Calendar, color: 'bg-purple-100 text-purple-600' },
          { name: 'Notifications', href: '/student/notifications', icon: Bell, color: 'bg-orange-100 text-orange-600' },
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
            <CardTitle>Upcoming Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            {assignments.length === 0 ? (
              <div className="text-gray-500">No upcoming assignments.</div>
            ) : (
              <ul className="space-y-4">
                {assignments.map((a: any) => (
                  <li key={a._id} className="flex justify-between items-center border-b pb-2 last:border-0 dark:border-gray-800">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{a.course?.title}</div>
                    </div>
                    <div className="text-sm font-semibold text-red-500">
                      Due: {new Date(a.dueDate).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Announcements</CardTitle>
          </CardHeader>
          <CardContent>
            {announcements.length === 0 ? (
              <div className="text-gray-500">No recent announcements.</div>
            ) : (
              <ul className="space-y-4">
                {announcements.map((a: any) => (
                  <li key={a._id} className="border-b pb-2 last:border-0 dark:border-gray-800">
                    <div className="font-medium text-lg">{a.title}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">{new Date(a.publishedAt).toLocaleDateString()}</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                      {a.body?.[0]?.children?.[0]?.text || 'View details...'}
                    </div>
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

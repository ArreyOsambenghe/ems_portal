import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { client } from '@/sanity/lib/client'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Users, BookOpen, Building, FileText, PieChart } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  const user = session?.user as any

  // Get system stats
  const totalStudents = await client.fetch(`count(*[_type == "user" && role == "student"])`)
  const totalTeachers = await client.fetch(`count(*[_type == "user" && role == "teacher"])`)
  const totalCourses = await client.fetch(`count(*[_type == "course"])`)
  const totalDepartments = await client.fetch(`count(*[_type == "department"])`)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600"><Users size={24} /></div>
            <div>
              <div className="text-sm text-gray-500">Total Students</div>
              <div className="text-2xl font-bold">{totalStudents}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100 text-green-600"><Users size={24} /></div>
            <div>
              <div className="text-sm text-gray-500">Total Teachers</div>
              <div className="text-2xl font-bold">{totalTeachers}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600"><BookOpen size={24} /></div>
            <div>
              <div className="text-sm text-gray-500">Total Courses</div>
              <div className="text-2xl font-bold">{totalCourses}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 rounded-full bg-orange-100 text-orange-600"><Building size={24} /></div>
            <div>
              <div className="text-sm text-gray-500">Departments</div>
              <div className="text-2xl font-bold">{totalDepartments}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {[
          { name: 'User Management', href: '/admin/users', icon: Users, desc: 'Manage roles and accounts' },
          { name: 'Course Management', href: '/admin/courses', icon: BookOpen, desc: 'Assign teachers and departments' },
          { name: 'Document Management', href: '/admin/documents', icon: FileText, desc: 'Upload school policies and docs' },
          { name: 'Analytics & Reports', href: '/admin/reports', icon: PieChart, desc: 'View student performance insights' },
          { name: 'Department Management', href: '/studio/structure/department', icon: Building, desc: 'Manage in Sanity Studio' }
        ].map(item => (
          <Link key={item.name} href={item.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <item.icon size={20} className="text-blue-500" />
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { TeacherCoursesClient } from './TeacherCoursesClient'

export default async function TeacherCoursesList() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  // Fetch teacher's department
  const user = await client.fetch(`*[_type == "user" && _id == $userId][0]{ department }`, { userId })

  // Fetch all courses in that department
  const courses = await client.fetch(`
    *[_type == "course" && department._ref == $deptId] | order(title asc) {
      _id, title, description, assignedTeacher->{_ref, name}, enrolledStudents
    }
  `, { deptId: user?.department?._ref })

  // Fetch the teacher's pending/past assignment requests
  const requests = await client.fetch(`
    *[_type == "courseTeacherRequest" && teacher._ref == $userId] {
      _id, course, status
    }
  `, { userId })

  return <TeacherCoursesClient courses={courses || []} requests={requests || []} userId={userId} />
}

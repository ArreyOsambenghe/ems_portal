import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { StudentCoursesClient } from './StudentCoursesClient'

export default async function StudentCoursesList() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  // Get user's department
  const user = await client.fetch(`*[_type == "user" && _id == $userId][0]{ department }`, { userId })
  
  // Fetch all courses in this department
  const courses = await client.fetch(`
    *[_type == "course" && department._ref == $deptId] | order(title asc) {
      _id, title, description, "teacher": assignedTeacher->name, enrolledStudents
    }
  `, { deptId: user?.department?._ref })

  // Fetch the student's enrollment requests
  const enrollments = await client.fetch(`
    *[_type == "courseEnrollment" && student._ref == $userId] {
      _id, course, status
    }
  `, { userId })

  return <StudentCoursesClient courses={courses || []} enrollments={enrollments} userId={userId} />
}

'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { revalidatePath } from 'next/cache'

// Helper to create notifications
async function createNotification(userId: string, title: string, message: string) {
  await client.create({
    _type: 'notification',
    user: { _type: 'reference', _ref: userId },
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  })
}

export async function requestEnrollment(courseId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) throw new Error('Unauthorized')
  
  const userId = (session.user as any).id
  const role = (session.user as any).role

  if (role !== 'student') {
    throw new Error('Only students can request enrollment')
  }

  // Check if already requested or enrolled
  const existingRequest = await client.fetch(`
    *[_type == "courseEnrollment" && course._ref == $courseId && student._ref == $userId][0]
  `, { courseId, userId })

  if (existingRequest) {
    throw new Error(`Enrollment already requested (Status: ${existingRequest.status})`)
  }

  // Create the request
  await client.create({
    _type: 'courseEnrollment',
    student: { _type: 'reference', _ref: userId },
    course: { _type: 'reference', _ref: courseId },
    status: 'pending',
    requestedAt: new Date().toISOString()
  })

  revalidatePath('/student/courses')
  return { success: true }
}

export async function approveEnrollment(requestId: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    throw new Error('Unauthorized - Admin only')
  }

  const request = await client.fetch(`*[_type == "courseEnrollment" && _id == $requestId][0]{
    _id, student, course->{_id, title, enrolledStudents}
  }`, { requestId })

  if (!request) throw new Error('Request not found')

  // Update request status
  await client.patch(requestId).set({ status: 'approved' }).commit()

  // Add student to course enrolledStudents array
  const currentEnrolled = request.course.enrolledStudents || []
  const isAlreadyEnrolled = currentEnrolled.some((ref: any) => ref._ref === request.student._ref)

  if (!isAlreadyEnrolled) {
    await client.patch(request.course._id)
      .setIfMissing({ enrolledStudents: [] })
      .append('enrolledStudents', [{ _type: 'reference', _ref: request.student._ref }])
      .commit()
  }

  // Notify student
  await createNotification(
    request.student._ref, 
    'Enrollment Approved', 
    `Your enrollment request for "${request.course.title}" has been approved.`
  )

  revalidatePath('/admin/enrollments')
  return { success: true }
}

export async function rejectEnrollment(requestId: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    throw new Error('Unauthorized - Admin only')
  }

  const request = await client.fetch(`*[_type == "courseEnrollment" && _id == $requestId][0]{
    _id, student, course->{title}
  }`, { requestId })

  if (!request) throw new Error('Request not found')

  // Update request status
  await client.patch(requestId).set({ status: 'rejected' }).commit()

  // Notify student
  await createNotification(
    request.student._ref, 
    'Enrollment Rejected', 
    `Your enrollment request for "${request.course.title}" has been rejected.`
  )

  revalidatePath('/admin/enrollments')
  return { success: true }
}

export async function requestToTeachCourse(courseId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) throw new Error('Unauthorized')
  
  const userId = (session.user as any).id
  const role = (session.user as any).role

  if (role !== 'teacher') {
    throw new Error('Only teachers can request to teach a course')
  }

  // Check if already requested
  const existingRequest = await client.fetch(`
    *[_type == "courseTeacherRequest" && course._ref == $courseId && teacher._ref == $userId][0]
  `, { courseId, userId })

  if (existingRequest) {
    throw new Error(`Assignment already requested (Status: ${existingRequest.status})`)
  }

  // Create the request
  await client.create({
    _type: 'courseTeacherRequest',
    teacher: { _type: 'reference', _ref: userId },
    course: { _type: 'reference', _ref: courseId },
    status: 'pending',
    requestedAt: new Date().toISOString()
  })

  revalidatePath('/teacher/courses')
  return { success: true }
}

export async function approveTeacherRequest(requestId: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    throw new Error('Unauthorized - Admin only')
  }

  const request = await client.fetch(`*[_type == "courseTeacherRequest" && _id == $requestId][0]{
    _id, teacher, course->{_id, title}
  }`, { requestId })

  if (!request) throw new Error('Request not found')

  // Update request status
  await client.patch(requestId).set({ status: 'approved' }).commit()

  // Update course assignedTeacher
  await client.patch(request.course._id)
    .set({ assignedTeacher: { _type: 'reference', _ref: request.teacher._ref } })
    .commit()

  // Notify teacher
  await createNotification(
    request.teacher._ref, 
    'Course Assignment Approved', 
    `Your request to teach "${request.course.title}" has been approved.`
  )

  revalidatePath('/admin/teacher-requests')
  return { success: true }
}

export async function rejectTeacherRequest(requestId: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    throw new Error('Unauthorized - Admin only')
  }

  const request = await client.fetch(`*[_type == "courseTeacherRequest" && _id == $requestId][0]{
    _id, teacher, course->{title}
  }`, { requestId })

  if (!request) throw new Error('Request not found')

  // Update request status
  await client.patch(requestId).set({ status: 'rejected' }).commit()

  // Notify teacher
  await createNotification(
    request.teacher._ref, 
    'Course Assignment Rejected', 
    `Your request to teach "${request.course.title}" has been rejected.`
  )

  revalidatePath('/admin/teacher-requests')
  return { success: true }
}

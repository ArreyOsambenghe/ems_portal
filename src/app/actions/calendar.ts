'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function checkUnseenCalendarEvents() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  if (!userId) return false

  const user = await client.fetch(`*[_type == "user" && _id == $userId][0]{ lastCalendarViewedAt, role }`, { userId })
  if (!user) return false

  const lastViewed = user.lastCalendarViewedAt || '1970-01-01T00:00:00Z'
  const now = new Date().toISOString()

  // For students: check for upcoming approved exams or live sessions in enrolled courses that were added after lastViewed
  if (user.role === 'student') {
    const enrolledCourseIds = await client.fetch(
      `*[_type == "courseEnrollment" && student._ref == $userId && status == "approved"].course._ref`,
      { userId }
    )
    if (!enrolledCourseIds || enrolledCourseIds.length === 0) return false

    const count = await client.fetch(`
      count(*[
        (_type == "exam" && status == "approved" && scheduledAt > $now && course._ref in $courseIds && _createdAt > $lastViewed) ||
        (_type == "liveSession" && status in ["scheduled","live"] && scheduledAt > $now && course._ref in $courseIds && _createdAt > $lastViewed) ||
        (_type == "academicEvent" && visibility in ["all","student"] && startDate > $now && _createdAt > $lastViewed)
      ])
    `, { now, courseIds: enrolledCourseIds, lastViewed })
    return count > 0
  }

  // For teachers: upcoming exams they created or sessions they teach
  if (user.role === 'teacher') {
    const count = await client.fetch(`
      count(*[
        (_type == "exam" && createdBy._ref == $userId && scheduledAt > $now && _createdAt > $lastViewed) ||
        (_type == "liveSession" && teacher._ref == $userId && scheduledAt > $now && _createdAt > $lastViewed) ||
        (_type == "academicEvent" && visibility in ["all","teacher"] && startDate > $now && _createdAt > $lastViewed)
      ])
    `, { now, userId, lastViewed })
    return count > 0
  }

  return false
}

export async function markCalendarViewed() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  if (!userId) return

  await client.patch(userId).set({ lastCalendarViewedAt: new Date().toISOString() }).commit()
}

export async function createAcademicEvent(data: {
  title: string
  description: string
  startDate: string
  endDate: string
  type: string
  visibility: string
}) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const role = (session?.user as any)?.role

  if (role !== 'admin') {
    throw new Error('Unauthorized')
  }

  // Create the event
  const newEvent = await client.create({
    _type: 'academicEvent',
    ...data,
    createdBy: {
      _type: 'reference',
      _ref: userId
    }
  })

  // Create notifications based on visibility
  let userQuery = ''
  if (data.visibility === 'all') {
    userQuery = '*[_type == "user"]{_id}'
  } else if (data.visibility === 'student') {
    userQuery = '*[_type == "user" && role == "student"]{_id}'
  } else if (data.visibility === 'teacher') {
    userQuery = '*[_type == "user" && role == "teacher"]{_id}'
  }

  if (userQuery) {
    const usersToNotify = await client.fetch(userQuery)
    const notifications = usersToNotify.map((u: any) => ({
      _type: 'notification',
      title: 'New Academic Event',
      message: `New academic event: ${data.title} on ${new Date(data.startDate).toLocaleDateString()}`,
      user: { _type: 'reference', _ref: u._id },
      type: 'system',
      read: false,
      createdAt: new Date().toISOString()
    }))

    // Use transaction to create notifications in bulk
    const transaction = client.transaction()
    notifications.forEach((n: any) => transaction.create(n))
    await transaction.commit()
  }

  return newEvent
}

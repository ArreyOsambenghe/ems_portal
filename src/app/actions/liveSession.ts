'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function createSession(data: { title: string, description: string, courseId: string, scheduledAt: string, duration: number }) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userRole = (session?.user as any)?.role

  if (!userId || userRole !== 'teacher') throw new Error('Unauthorized')

  const course = await client.fetch(`*[_type == "course" && _id == $courseId][0]`, { courseId: data.courseId })
  if (!course) throw new Error('Course not found')

  const roomName = `kbui-${course.slug?.current || 'session'}-${Date.now()}`
  const meetingUrl = `https://meet.jit.si/${roomName}`

  const liveSession = await client.create({
    _type: 'liveSession',
    title: data.title,
    description: data.description,
    course: { _type: 'reference', _ref: data.courseId },
    teacher: { _type: 'reference', _ref: userId },
    scheduledAt: data.scheduledAt,
    duration: Number(data.duration),
    roomName,
    status: 'scheduled',
    meetingUrl
  })

  if (course.enrolledStudents && course.enrolledStudents.length > 0) {
    const transaction = client.transaction()
    course.enrolledStudents.forEach((studentRef: any) => {
      transaction.create({
        _type: 'notification',
        type: 'liveSession',
        recipient: { _type: 'reference', _ref: studentRef._ref },
        message: `New class scheduled: ${data.title} on ${new Date(data.scheduledAt).toLocaleString()}`,
        isRead: false,
        createdAt: new Date().toISOString()
      })
    })
    await transaction.commit()
  }

  return liveSession
}

export async function launchSession(sessionId: string) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userRole = (session?.user as any)?.role

  if (!userId || userRole !== 'teacher') throw new Error('Unauthorized')

  const liveSession = await client.fetch(`*[_type == "liveSession" && _id == $sessionId][0]{
    ...,
    course->{enrolledStudents},
    teacher->{_id, name}
  }`, { sessionId })

  if (!liveSession) throw new Error('Session not found')
  if (liveSession.teacher?._id !== userId) throw new Error('Not the teacher of this session')

  const scheduledTime = new Date(liveSession.scheduledAt).getTime()
  const now = Date.now()
  const tenMins = 10 * 60 * 1000

  // Allow launching if within 10 minutes before, or anytime after
  if (scheduledTime - now > tenMins) {
    throw new Error('Too early to launch')
  }

  await client.patch(sessionId).set({ status: 'live' }).commit()

  if (liveSession.course?.enrolledStudents) {
    const transaction = client.transaction()
    liveSession.course.enrolledStudents.forEach((studentRef: any) => {
      transaction.create({
        _type: 'notification',
        type: 'liveSession',
        recipient: { _type: 'reference', _ref: studentRef._ref },
        message: `${liveSession.teacher.name}'s class ${liveSession.title} is now live. Join now!`,
        isRead: false,
        createdAt: new Date().toISOString()
      })
    })
    await transaction.commit()
  }

  return true
}

export async function endSession(sessionId: string) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userRole = (session?.user as any)?.role

  if (!userId || userRole !== 'teacher') throw new Error('Unauthorized')

  await client.patch(sessionId).set({ status: 'ended' }).commit()
  return true
}

export async function cancelSession(sessionId: string, reason: string) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userRole = (session?.user as any)?.role

  if (!userId || userRole !== 'teacher') throw new Error('Unauthorized')

  const liveSession = await client.fetch(`*[_type == "liveSession" && _id == $sessionId][0]{
    ...,
    course->{enrolledStudents}
  }`, { sessionId })

  if (!liveSession) throw new Error('Session not found')

  await client.patch(sessionId).set({ status: 'cancelled', cancelReason: reason }).commit()

  if (liveSession.course?.enrolledStudents) {
    const transaction = client.transaction()
    liveSession.course.enrolledStudents.forEach((studentRef: any) => {
      transaction.create({
        _type: 'notification',
        type: 'liveSession',
        recipient: { _type: 'reference', _ref: studentRef._ref },
        message: `Class ${liveSession.title} scheduled for ${new Date(liveSession.scheduledAt).toLocaleString()} has been cancelled. Reason: ${reason}`,
        isRead: false,
        createdAt: new Date().toISOString()
      })
    })
    await transaction.commit()
  }

  return true
}

export async function recordAttendance(sessionId: string) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userName = (session?.user as any)?.name

  if (!userId) throw new Error('Unauthorized')

  // Check if session exists and is live
  const liveSession = await client.fetch(`*[_type == "liveSession" && _id == $sessionId][0]`, { sessionId })
  if (!liveSession || liveSession.status !== 'live') throw new Error('Session is not live')

  // Check if attendance already exists
  const existing = await client.fetch(`*[_type == "sessionAttendance" && session._ref == $sessionId && student._ref == $userId][0]`, { sessionId, userId })

  if (existing) {
    return existing._id
  }

  const attendance = await client.create({
    _type: 'sessionAttendance',
    session: { _type: 'reference', _ref: sessionId },
    student: { _type: 'reference', _ref: userId },
    joinedAt: new Date().toISOString()
  })

  // Notify teacher
  if (liveSession.teacher?._ref) {
    await client.create({
      _type: 'notification',
      type: 'liveSession',
      recipient: { _type: 'reference', _ref: liveSession.teacher._ref },
      message: `${userName} joined your class ${liveSession.title}`,
      isRead: false,
      createdAt: new Date().toISOString()
    })
  }

  return attendance._id
}

export async function leaveSession(attendanceId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user) throw new Error('Unauthorized')

  const attendance = await client.fetch(`*[_type == "sessionAttendance" && _id == $attendanceId][0]`, { attendanceId })
  if (!attendance) return false

  const leftAt = new Date()
  const joinedAt = new Date(attendance.joinedAt)
  const durationMins = Math.round((leftAt.getTime() - joinedAt.getTime()) / 60000)

  await client.patch(attendanceId).set({ leftAt: leftAt.toISOString(), duration: durationMins }).commit()
  return true
}

'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { revalidatePath } from 'next/cache'

export type ViolationType = "no_face" | "multiple_faces" | "looking_away" | "tab_switch" | "fullscreen_exit" | "motion_blur"

export async function logViolation(attemptId: string, violation: { type: ViolationType, timestamp: string, snapshotBase64?: string }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'student') {
    throw new Error('Unauthorized')
  }

  // Get the current attempt
  const attempt = await client.fetch(`*[_type == "examAttempt" && _id == $id][0] {
    _id, warningCount, proctorLog, exam->{ _id, title, course->{ teacher->{ _id } } }, student->{ name }
  }`, { id: attemptId })

  if (!attempt) throw new Error('Attempt not found')

  const currentWarnings = attempt.warningCount || 0
  const newWarnings = currentWarnings + 1

  let proctorStatus = 'warned'
  let flagged = false

  if (newWarnings >= 5) {
    proctorStatus = 'terminated'
    flagged = true
  } else if (newWarnings >= 3) {
    proctorStatus = 'flagged'
    flagged = true
  }

  const newLogEntry = {
    _key: crypto.randomUUID(),
    type: violation.type,
    timestamp: violation.timestamp,
    count: newWarnings,
    ...(violation.snapshotBase64 ? { snapshotBase64: violation.snapshotBase64 } : {})
  }

  // Mutate attempt
  const mutations = client.patch(attemptId)
    .setIfMissing({ proctorLog: [] })
    .append('proctorLog', [newLogEntry])
    .set({ 
      warningCount: newWarnings,
      proctorStatus,
      flagged
    })

  if (newWarnings >= 5) {
    mutations.set({ status: 'submitted', submittedAt: new Date().toISOString() })
  }

  await mutations.commit()

  // Notify teacher if flagged
  if (newWarnings === 3) {
    const teacherId = attempt.exam?.course?.teacher?._id
    if (teacherId) {
      await client.create({
        _type: 'notification',
        userId: teacherId,
        title: 'Exam Flagged',
        message: `${attempt.student?.name} has been flagged during ${attempt.exam?.title} (3+ warnings).`,
        isRead: false,
        createdAt: new Date().toISOString()
      })
    }
  }

  revalidatePath(`/student/exams/${attempt.exam._id}/take`)
  return { success: true, proctorStatus, warningCount: newWarnings }
}

export async function overrideFlag(attemptId: string) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'teacher') {
    throw new Error('Unauthorized')
  }

  await client.patch(attemptId)
    .set({ flagged: false, proctorStatus: 'clean' })
    .commit()

  // Revalidate to update UI
  const attempt = await client.fetch(`*[_type == "examAttempt" && _id == $id][0] { exam }`, { id: attemptId })
  revalidatePath(`/teacher/exams/${attempt.exam._ref}/proctor-review`)
  return { success: true }
}

export async function disqualifyAttempt(attemptId: string) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'teacher') {
    throw new Error('Unauthorized')
  }

  const attempt = await client.fetch(`*[_type == "examAttempt" && _id == $id][0] { exam->{ title }, student->{ _id } }`, { id: attemptId })

  await client.patch(attemptId)
    .set({ status: 'disqualified', proctorStatus: 'terminated' })
    .commit()

  // Notify student
  if (attempt.student?._id) {
    await client.create({
      _type: 'notification',
      userId: attempt.student._id,
      title: 'Exam Disqualified',
      message: `Your exam attempt for ${attempt.exam?.title} has been disqualified by the proctor.`,
      isRead: false,
      createdAt: new Date().toISOString()
    })
  }

  revalidatePath(`/teacher/exams/${attempt.exam._ref}/proctor-review`)
  return { success: true }
}

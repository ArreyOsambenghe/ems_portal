'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function submitGrade(submissionId: string, grade: number, feedback: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'teacher') {
    throw new Error('Unauthorized')
  }

  await client.patch(submissionId).set({
    grade,
    feedback,
    status: 'graded'
  }).commit()

  const submission = await client.fetch(`*[_id == $id][0]`, { id: submissionId })
  if (submission && submission.student) {
    await client.create({
      _type: 'notification',
      recipient: { _type: 'reference', _ref: submission.student._ref },
      message: `Your assignment has been graded: ${grade}%`,
      type: 'grade',
      isRead: false,
      createdAt: new Date().toISOString()
    })
  }

  return { success: true }
}

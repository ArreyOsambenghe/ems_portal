'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function submitAssignment(assignmentId: string, file: File) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'student') {
    throw new Error('Unauthorized')
  }

  const asset = await client.assets.upload('file', file, { filename: file.name })

  await client.create({
    _type: 'submission',
    assignment: { _type: 'reference', _ref: assignmentId },
    student: { _type: 'reference', _ref: (session?.user as any)?.id },
    submittedAt: new Date().toISOString(),
    status: 'pending',
    fileUrl: { _type: 'file', asset: { _type: 'reference', _ref: asset._id } }
  })

  return { success: true }
}

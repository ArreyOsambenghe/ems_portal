'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function uploadDocument(formData: FormData) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    throw new Error('Unauthorized')
  }

  const title = formData.get('title') as string
  const category = formData.get('category') as string
  const visibility = formData.get('visibility') as string
  const file = formData.get('file') as File

  if (!title || !file) throw new Error('Missing title or file')

  const asset = await client.assets.upload('file', file, { filename: file.name })

  await client.create({
    _type: 'schoolDocument',
    title,
    category,
    visibility,
    uploadedBy: { _type: 'reference', _ref: (session?.user as any)?.id },
    file: { _type: 'file', asset: { _type: 'reference', _ref: asset._id } },
    uploadedAt: new Date().toISOString()
  })

  return { success: true }
}

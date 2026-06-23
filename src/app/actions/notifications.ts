'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function markNotificationRead(id: string) {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Unauthorized')

  await client.patch(id).set({ isRead: true }).commit()
  return { success: true }
}

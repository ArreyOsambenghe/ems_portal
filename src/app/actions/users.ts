'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function updateUserRole(userId: string, newRole: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    throw new Error('Unauthorized')
  }

  await client.patch(userId).set({ role: newRole }).commit()
  return { success: true }
}

'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { revalidatePath } from 'next/cache'

export async function createAnnouncement(data: {
  title: string
  body: string
  targetRole: string
  allowFeedback: boolean
}) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const role = (session?.user as any)?.role

  if (role !== 'admin') throw new Error('Unauthorized')
  if (!data.title.trim()) throw new Error('Title is required')
  if (!data.body.trim()) throw new Error('Body is required')

  const announcement = await client.create({
    _type: 'announcement',
    title: data.title.trim(),
    body: data.body.trim(),
    targetRole: data.targetRole,
    allowFeedback: data.allowFeedback,
    publishedAt: new Date().toISOString(),
    createdBy: { _type: 'reference', _ref: userId }
  })

  // Send notifications to targeted users
  let userQuery = '*[_type == "user"]{_id}'
  if (data.targetRole === 'student') userQuery = '*[_type == "user" && role == "student"]{_id}'
  if (data.targetRole === 'teacher') userQuery = '*[_type == "user" && role == "teacher"]{_id}'

  const users = await client.fetch(userQuery)
  const transaction = client.transaction()
  users.forEach((u: any) => {
    transaction.create({
      _type: 'notification',
      title: `📢 ${data.title}`,
      message: data.body.length > 120 ? data.body.slice(0, 120) + '…' : data.body,
      user: { _type: 'reference', _ref: u._id },
      type: 'announcement',
      read: false,
      createdAt: new Date().toISOString(),
    })
  })
  await transaction.commit()

  revalidatePath('/admin/announcements')
  return { success: true, id: announcement._id }
}

export async function submitFeedback(announcementId: string, message: string) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const userName = (session?.user as any)?.name || (session?.user as any)?.email || 'Unknown'
  const userRole = (session?.user as any)?.role

  if (!session) throw new Error('You must be logged in')
  if (!message.trim()) throw new Error('Message cannot be empty')

  await client
    .patch(announcementId)
    .setIfMissing({ feedback: [] })
    .append('feedback', [{
      _key: crypto.randomUUID(),
      authorId: userId,
      authorName: userName,
      authorRole: userRole,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    }])
    .commit()

  revalidatePath('/admin/announcements')
  revalidatePath('/student/announcements')
  revalidatePath('/teacher/announcements')
  return { success: true }
}

export async function deleteAnnouncement(announcementId: string) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') throw new Error('Unauthorized')

  await client.delete(announcementId)
  revalidatePath('/admin/announcements')
  return { success: true }
}

export async function getAnnouncements(role: string) {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error('Unauthorized')

  let filter = '_type == "announcement"'
  if (role === 'student') filter += ' && targetRole in ["all", "student"]'
  if (role === 'teacher') filter += ' && targetRole in ["all", "teacher"]'

  return client.fetch(`
    *[${filter}] | order(publishedAt desc) {
      _id, title, body, targetRole, allowFeedback, publishedAt,
      createdBy->{ name },
      feedback[] { _key, authorId, authorName, authorRole, message, createdAt }
    }
  `)
}

export async function checkUnseenAnnouncements(): Promise<boolean> {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  const role = (session?.user as any)?.role
  if (!userId || role === 'admin') return false

  const user = await client.fetch(
    `*[_type == "user" && _id == $userId][0]{ lastAnnouncementViewedAt }`,
    { userId }
  )
  const lastViewed = user?.lastAnnouncementViewedAt || '1970-01-01T00:00:00Z'

  const roleFilter =
    role === 'student'
      ? 'targetRole in ["all", "student"]'
      : 'targetRole in ["all", "teacher"]'

  const count = await client.fetch(
    `count(*[_type == "announcement" && ${roleFilter} && publishedAt > $lastViewed])`,
    { lastViewed }
  )
  return count > 0
}

export async function markAnnouncementsViewed(): Promise<void> {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id
  if (!userId) return

  await client
    .patch(userId)
    .set({ lastAnnouncementViewedAt: new Date().toISOString() })
    .commit()
}


import { getAnnouncements } from '@/app/actions/announcements'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { AnnouncementsClient } from '@/components/announcements/AnnouncementsClient'

export default async function StudentAnnouncementsPage() {
  const session = await getServerSession(authOptions)
  const user = {
    id: (session?.user as any)?.id,
    name: (session?.user as any)?.name || (session?.user as any)?.email,
    role: 'student',
  }

  const announcements = await getAnnouncements('student')

  return <AnnouncementsClient announcements={announcements} currentUser={user} />
}

import { getAnnouncements } from '@/app/actions/announcements'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { AdminAnnouncementsClient } from './AdminAnnouncementsClient'

export default async function AdminAnnouncementsPage() {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'admin') {
    return <div className="p-8 text-red-600 font-bold">Unauthorized</div>
  }

  const announcements = await getAnnouncements('admin')

  return <AdminAnnouncementsClient announcements={announcements} />
}

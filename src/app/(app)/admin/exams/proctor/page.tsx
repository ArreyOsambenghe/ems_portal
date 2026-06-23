import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { AdminProctorClient } from './AdminProctorClient'

export default async function AdminProctorDashboard() {
  const session = await getServerSession(authOptions)

  if ((session?.user as any)?.role !== 'admin') {
    return <div className="p-8 text-red-600 font-bold">Unauthorized</div>
  }

  const flaggedAttempts = await client.fetch(`
    *[_type == "examAttempt" && flagged == true] | order(_createdAt desc) {
      _id, warningCount, proctorStatus, status, flagged, _createdAt,
      student->{ name, email },
      exam->{ title, course->{ title, code } }
    }
  `)

  const allFlaggedCount = flaggedAttempts.length
  const terminatedCount = flaggedAttempts.filter((a: any) => a.proctorStatus === 'terminated').length
  const disqualifiedCount = flaggedAttempts.filter((a: any) => a.status === 'disqualified').length

  return (
    <AdminProctorClient 
      attempts={flaggedAttempts} 
      stats={{ allFlaggedCount, terminatedCount, disqualifiedCount }} 
    />
  )
}

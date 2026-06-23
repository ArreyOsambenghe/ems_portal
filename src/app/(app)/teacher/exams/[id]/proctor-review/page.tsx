import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { ProctorReviewClient } from '@/app/(app)/teacher/exams/[id]/proctor-review/ProctorReviewClient'

export default async function ProctorReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  if ((session?.user as any)?.role !== 'teacher') {
    return <div className="p-8 text-red-600 font-bold">Unauthorized</div>
  }

  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]{ _id, title, course->{ title } }`, { id })

  const attempts = await client.fetch(`
    *[_type == "examAttempt" && exam._ref == $examId] | order(warningCount desc) {
      _id, warningCount, flagged, proctorStatus, status,
      proctorLog[] { type, timestamp, count, snapshotBase64 },
      student->{ _id, name, email }
    }
  `, { examId: id })

  return <ProctorReviewClient exam={exam} attempts={attempts} />
}

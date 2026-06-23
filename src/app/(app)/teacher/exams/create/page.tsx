import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { CreateExamClient } from './CreateExamClient'

export default async function CreateExamPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const courses = await client.fetch(`
    *[_type == "course" && assignedTeacher._ref == $userId] {
      _id, title
    }
  `, { userId })

  return <CreateExamClient courses={courses} />
}

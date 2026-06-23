import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import CreateSessionClient from './CreateSessionClient'

export default async function CreateSessionPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const courses = await client.fetch(`
    *[_type == "course" && assignedTeacher._ref == $userId] | order(title asc) {
      _id, title
    }
  `, { userId })

  return <CreateSessionClient courses={courses || []} />
}

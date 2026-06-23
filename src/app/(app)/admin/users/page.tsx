import { client } from '@/sanity/lib/client'
import { UsersClient } from './UsersClient'

export default async function AdminUsersPage() {
  const users = await client.fetch(`
    *[_type == "user"] | order(name asc) {
      _id, name, email, role, department->{name}
    }
  `)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">User Management</h1>
      <UsersClient users={users} />
    </div>
  )
}

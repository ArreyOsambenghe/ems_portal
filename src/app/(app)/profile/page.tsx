import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  if (!userId) {
    redirect('/auth/signin')
  }

  // Fetch full user details from Sanity, including department name
  const user = await client.fetch(`
    *[_type == "user" && _id == $userId][0]{
      _id,
      name,
      email,
      role,
      bio,
      createdAt,
      department->{name}
    }
  `, { userId })

  if (!user) {
    return <div className="p-8">User not found</div>
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">User Profile / Profil Utilisateur</h1>
      </div>

      <Card className="shadow-lg border-t-4 border-blue-600">
        <CardHeader className="bg-gray-50 dark:bg-gray-900/50">
          <CardTitle className="text-2xl">{user.name}</CardTitle>
          <p className="text-sm text-gray-500 uppercase tracking-widest mt-1">
            {user.role}
          </p>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Email</h3>
              <p className="text-lg font-medium">{user.email}</p>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Department / Département</h3>
              <p className="text-lg font-medium">
                {user.department?.name || <span className="italic text-gray-400">Not assigned</span>}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase">Member Since / Membre Depuis</h3>
              <p className="text-lg font-medium">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase">User ID</h3>
              <p className="text-sm font-mono text-gray-600 dark:text-gray-400 mt-1">{user._id}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Biography / Biographie</h3>
            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                {user.bio || <span className="italic text-gray-400">No biography provided.</span>}
              </p>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  )
}

import { client } from '@/sanity/lib/client'
import { DocumentsClient } from './DocumentsClient'

export default async function AdminDocumentsPage() {
  const documents = await client.fetch(`
    *[_type == "schoolDocument"] | order(uploadedAt desc) {
      _id, title, category, visibility, "fileUrl": file.asset->url
    }
  `)

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Document Management</h1>
      <DocumentsClient documents={documents} />
    </div>
  )
}

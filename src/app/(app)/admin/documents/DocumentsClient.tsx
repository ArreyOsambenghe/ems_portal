'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadDocument } from '@/app/actions/documents'

export function DocumentsClient({ documents }: { documents: any[] }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    try {
      await uploadDocument(formData)
      alert('Document uploaded successfully!')
      router.refresh()
      ;(e.target as HTMLFormElement).reset()
    } catch (error) {
      alert('Failed to upload document.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="md:col-span-1 h-fit">
        <CardHeader>
          <CardTitle>Upload Document</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input required name="title" />
            </div>
            <div>
              <Label>Category</Label>
              <select name="category" className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700">
                <option value="policy">Policy</option>
                <option value="academic">Academic</option>
                <option value="administrative">Administrative</option>
              </select>
            </div>
            <div>
              <Label>Visibility</Label>
              <select name="visibility" className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700">
                <option value="public">Public</option>
                <option value="teacher">Teacher Only</option>
                <option value="admin">Admin Only</option>
              </select>
            </div>
            <div>
              <Label>File</Label>
              <Input type="file" required name="file" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Existing Documents</CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="text-gray-500">No documents uploaded yet.</p>
          ) : (
            <ul className="space-y-4">
              {documents.map((doc: any) => (
                <li key={doc._id} className="flex justify-between items-center p-3 border rounded">
                  <div>
                    <div className="font-semibold">{doc.title}</div>
                    <div className="text-xs text-gray-500 capitalize">{doc.category} &middot; {doc.visibility}</div>
                  </div>
                  {doc.fileUrl && (
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-sm font-medium">
                      Download
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export const documentSchema = {
  name: 'schoolDocument',
  title: 'Document',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'file', title: 'File', type: 'file' },
    { name: 'uploadedBy', title: 'Uploaded By', type: 'reference', to: [{ type: 'user' }] },
    { name: 'category', title: 'Category', type: 'string', options: { list: ['policy', 'academic', 'administrative'] } },
    { name: 'visibility', title: 'Visibility', type: 'string', options: { list: ['public', 'teacher', 'admin'] } },
    { name: 'uploadedAt', title: 'Uploaded At', type: 'datetime' }
  ]
}

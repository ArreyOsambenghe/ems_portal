export const course = {
  name: 'course',
  title: 'Course',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title' } },
    { name: 'description', title: 'Description', type: 'text' },
    { name: 'department', title: 'Department', type: 'reference', to: [{ type: 'department' }] },
    { name: 'assignedTeacher', title: 'Assigned Teacher', type: 'reference', to: [{ type: 'user' }] },
    { name: 'enrolledStudents', title: 'Enrolled Students', type: 'array', of: [{ type: 'reference', to: [{ type: 'user' }] }] },
    { name: 'materials', title: 'Materials', type: 'array', of: [{ type: 'file' }, { type: 'object', name: 'externalLink', title: 'External Link', fields: [{ name: 'url', type: 'url', title: 'URL' }] }] },
    { name: 'createdAt', title: 'Created At', type: 'datetime' }
  ]
}

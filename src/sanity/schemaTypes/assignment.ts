export const assignment = {
  name: 'assignment',
  title: 'Assignment',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'course', title: 'Course', type: 'reference', to: [{ type: 'course' }] },
    { name: 'dueDate', title: 'Due Date', type: 'datetime' },
    { name: 'description', title: 'Description', type: 'text' },
    { name: 'attachments', title: 'Attachments', type: 'array', of: [{ type: 'file' }] },
    { name: 'createdBy', title: 'Created By', type: 'reference', to: [{ type: 'user' }] }
  ]
}

export const submission = {
  name: 'submission',
  title: 'Submission',
  type: 'document',
  fields: [
    { name: 'assignment', title: 'Assignment', type: 'reference', to: [{ type: 'assignment' }] },
    { name: 'student', title: 'Student', type: 'reference', to: [{ type: 'user' }] },
    { name: 'submittedAt', title: 'Submitted At', type: 'datetime' },
    { name: 'fileUrl', title: 'File URL', type: 'file' },
    { name: 'grade', title: 'Grade', type: 'number' },
    { name: 'feedback', title: 'Feedback', type: 'text' },
    { name: 'status', title: 'Status', type: 'string', options: { list: ['pending', 'graded'] }, initialValue: 'pending' }
  ]
}

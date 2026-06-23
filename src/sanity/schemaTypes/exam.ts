export const exam = {
  name: 'exam',
  title: 'Exam',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'description', title: 'Description', type: 'text' },
    { name: 'course', title: 'Course', type: 'reference', to: [{ type: 'course' }] },
    { name: 'createdBy', title: 'Created By', type: 'reference', to: [{ type: 'user' }] },
    { name: 'type', title: 'Type', type: 'string', options: { list: ['mcq', 'essay', 'mixed'] } },
    { name: 'duration', title: 'Duration (minutes)', type: 'number' },
    { name: 'scheduledAt', title: 'Scheduled At', type: 'datetime' },
    { name: 'deadline', title: 'Deadline', type: 'datetime' },
    { name: 'totalMarks', title: 'Total Marks', type: 'number' },
    { name: 'passMark', title: 'Pass Mark', type: 'number' },
    { 
      name: 'status', 
      title: 'Status', 
      type: 'string', 
      options: { list: ['draft', 'pending_approval', 'approved', 'rejected', 'closed'] } 
    },
    { name: 'approvedBy', title: 'Approved By', type: 'reference', to: [{ type: 'user' }] },
    { name: 'approvedAt', title: 'Approved At', type: 'datetime' },
    { name: 'rejectionReason', title: 'Rejection Reason', type: 'text' }
  ]
};

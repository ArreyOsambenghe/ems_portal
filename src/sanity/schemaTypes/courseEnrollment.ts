export const courseEnrollment = {
  name: 'courseEnrollment',
  title: 'Course Enrollment Request',
  type: 'document',
  fields: [
    {
      name: 'student',
      title: 'Student',
      type: 'reference',
      to: [{ type: 'user' }]
    },
    {
      name: 'course',
      title: 'Course',
      type: 'reference',
      to: [{ type: 'course' }]
    },
    {
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: ['pending', 'approved', 'rejected']
      },
      initialValue: 'pending'
    },
    {
      name: 'requestedAt',
      title: 'Requested At',
      type: 'datetime',
      initialValue: () => new Date().toISOString()
    }
  ]
}

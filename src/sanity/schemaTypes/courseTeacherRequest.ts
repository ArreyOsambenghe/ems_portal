export const courseTeacherRequest = {
  name: 'courseTeacherRequest',
  title: 'Course Teacher Request',
  type: 'document',
  fields: [
    {
      name: 'teacher',
      title: 'Teacher',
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

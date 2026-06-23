export const event = {
  name: 'event',
  title: 'Event',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'description', title: 'Description', type: 'text' },
    { name: 'date', title: 'Date', type: 'datetime' },
    { name: 'course', title: 'Course (Optional)', type: 'reference', to: [{ type: 'course' }] },
    { name: 'createdBy', title: 'Created By', type: 'reference', to: [{ type: 'user' }] }
  ]
}

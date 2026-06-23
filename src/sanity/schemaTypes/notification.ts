export const notification = {
  name: 'notification',
  title: 'Notification',
  type: 'document',
  fields: [
    { name: 'message', title: 'Message', type: 'string' },
    { name: 'recipient', title: 'Recipient', type: 'reference', to: [{ type: 'user' }] },
    { name: 'isRead', title: 'Is Read', type: 'boolean', initialValue: false },
    { name: 'type', title: 'Type', type: 'string', options: { list: ['assignment', 'grade', 'announcement', 'system', 'liveSession'] } },
    { name: 'createdAt', title: 'Created At', type: 'datetime' }
  ]
}

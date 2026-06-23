export const liveSession = {
  name: 'liveSession',
  title: 'Live Session',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'description', title: 'Description', type: 'text' },
    { name: 'course', title: 'Course', type: 'reference', to: [{ type: 'course' }] },
    { name: 'teacher', title: 'Teacher', type: 'reference', to: [{ type: 'user' }] },
    { name: 'scheduledAt', title: 'Scheduled At', type: 'datetime' },
    { name: 'duration', title: 'Duration (minutes)', type: 'number' },
    { name: 'roomName', title: 'Room Name', type: 'string' },
    {
      name: 'status',
      title: 'Status',
      type: 'string',
      options: { list: ['scheduled', 'live', 'ended', 'cancelled'] },
      initialValue: 'scheduled'
    },
    { name: 'meetingUrl', title: 'Meeting URL', type: 'url' },
    { name: 'recordingUrl', title: 'Recording URL', type: 'url' },
    { name: 'cancelReason', title: 'Cancel Reason', type: 'text' }
  ]
}

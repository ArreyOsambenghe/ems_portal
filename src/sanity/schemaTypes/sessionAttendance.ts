export const sessionAttendance = {
  name: 'sessionAttendance',
  title: 'Session Attendance',
  type: 'document',
  fields: [
    { name: 'session', title: 'Session', type: 'reference', to: [{ type: 'liveSession' }] },
    { name: 'student', title: 'Student', type: 'reference', to: [{ type: 'user' }] },
    { name: 'joinedAt', title: 'Joined At', type: 'datetime' },
    { name: 'leftAt', title: 'Left At', type: 'datetime' },
    { name: 'duration', title: 'Duration (minutes)', type: 'number' }
  ]
}

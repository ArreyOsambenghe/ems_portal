export const user = {
  name: 'user',
  title: 'User',
  type: 'document',
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    { name: 'email', title: 'Email', type: 'string' },
    { name: 'password', title: 'Password', type: 'string' },
    { name: 'role', title: 'Role', type: 'string', options: { list: ['admin', 'teacher', 'student'] } },
    { name: 'profileImage', title: 'Profile Image', type: 'image' },
    { name: 'department', title: 'Department', type: 'reference', to: [{ type: 'department' }] },
    { name: 'bio', title: 'Bio', type: 'text' },
    { name: 'cv', title: 'CV', type: 'file' },
    { name: 'lastCalendarViewedAt', title: 'Last Calendar Viewed At', type: 'datetime' },
    { name: 'lastAnnouncementViewedAt', title: 'Last Announcement Viewed At', type: 'datetime' },
    { name: 'createdAt', title: 'Created At', type: 'datetime' }
  ]
}

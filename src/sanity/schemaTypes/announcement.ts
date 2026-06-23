export const announcement = {
  name: 'announcement',
  title: 'Announcement',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title', type: 'string' },
    { name: 'body', title: 'Body', type: 'text' },
    {
      name: 'targetRole',
      title: 'Target Audience',
      type: 'string',
      options: { list: ['all', 'student', 'teacher'] }
    },
    { name: 'publishedAt', title: 'Published At', type: 'datetime' },
    { name: 'createdBy', title: 'Created By', type: 'reference', to: [{ type: 'user' }] },
    { name: 'allowFeedback', title: 'Allow Feedback / Replies', type: 'boolean', initialValue: false },
    {
      name: 'feedback',
      title: 'Feedback / Replies',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'authorId', title: 'Author ID', type: 'string' },
            { name: 'authorName', title: 'Author Name', type: 'string' },
            { name: 'authorRole', title: 'Author Role', type: 'string' },
            { name: 'message', title: 'Message', type: 'text' },
            { name: 'createdAt', title: 'Created At', type: 'datetime' },
          ]
        }
      ]
    }
  ]
}

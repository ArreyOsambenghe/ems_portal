export const examAttempt = {
  name: 'examAttempt',
  title: 'Exam Attempt',
  type: 'document',
  fields: [
    { name: 'exam', title: 'Exam', type: 'reference', to: [{ type: 'exam' }] },
    { name: 'student', title: 'Student', type: 'reference', to: [{ type: 'user' }] },
    { name: 'startedAt', title: 'Started At', type: 'datetime' },
    { name: 'submittedAt', title: 'Submitted At', type: 'datetime' },
    { name: 'timeSpent', title: 'Time Spent (seconds)', type: 'number' },
    { name: 'status', title: 'Status', type: 'string', options: { list: ['in_progress', 'submitted', 'graded', 'disqualified'] } },
    { name: 'totalScore', title: 'Total Score', type: 'number' },
    { 
      name: 'answers', 
      title: 'Answers', 
      type: 'array', 
      of: [
        {
          type: 'object',
          fields: [
            { name: 'question', title: 'Question', type: 'reference', to: [{ type: 'question' }] },
            { name: 'selectedOption', title: 'Selected Option', type: 'string' },
            { name: 'essayAnswer', title: 'Essay Answer', type: 'text' },
            { name: 'marksAwarded', title: 'Marks Awarded', type: 'number' },
            { name: 'teacherFeedback', title: 'Teacher Feedback', type: 'text' }
          ]
        }
      ] 
    },
    {
      name: 'proctorLog',
      title: 'Proctor Log',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'type', title: 'Type', type: 'string' },
            { name: 'timestamp', title: 'Timestamp', type: 'datetime' },
            { name: 'count', title: 'Count', type: 'number' },
            { name: 'snapshotBase64', title: 'Snapshot', type: 'text' }
          ]
        }
      ]
    },
    { name: 'warningCount', title: 'Warning Count', type: 'number', initialValue: 0 },
    { name: 'flagged', title: 'Flagged', type: 'boolean', initialValue: false },
    { name: 'proctorStatus', title: 'Proctor Status', type: 'string', options: { list: ['clean', 'warned', 'flagged', 'terminated'] }, initialValue: 'clean' }
  ]
};

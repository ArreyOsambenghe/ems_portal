export const academicEvent = {
  name: 'academicEvent',
  title: 'Academic Event',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Event Title',
      type: 'string',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text',
    },
    {
      name: 'startDate',
      title: 'Start Date',
      type: 'datetime',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'endDate',
      title: 'End Date',
      type: 'datetime',
      validation: (Rule: any) => Rule.required().min(Rule.valueOfField('startDate')),
    },
    {
      name: 'type',
      title: 'Event Type',
      type: 'string',
      options: {
        list: [
          { title: 'Holiday', value: 'holiday' },
          { title: 'Semester Start', value: 'semester_start' },
          { title: 'Semester End', value: 'semester_end' },
          { title: 'Registration Deadline', value: 'registration' },
          { title: 'General', value: 'general' },
        ],
      },
      validation: (Rule: any) => Rule.required(),
      initialValue: 'general',
    },
    {
      name: 'visibility',
      title: 'Visibility',
      type: 'string',
      options: {
        list: [
          { title: 'All Users', value: 'all' },
          { title: 'Students Only', value: 'student' },
          { title: 'Teachers Only', value: 'teacher' },
        ],
      },
      validation: (Rule: any) => Rule.required(),
      initialValue: 'all',
    },
    {
      name: 'createdBy',
      title: 'Created By',
      type: 'reference',
      to: [{ type: 'user' }],
      validation: (Rule: any) => Rule.required(),
    },
  ],
}

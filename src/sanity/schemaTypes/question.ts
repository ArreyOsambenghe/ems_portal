export const question = {
  name: 'question',
  title: 'Question',
  type: 'document',
  fields: [
    { name: 'exam', title: 'Exam', type: 'reference', to: [{ type: 'exam' }] },
    { name: 'type', title: 'Type', type: 'string', options: { list: ['mcq', 'essay'] } },
    { name: 'order', title: 'Order', type: 'number' },
    { name: 'questionText', title: 'Question Text', type: 'text' },
    { name: 'marks', title: 'Marks', type: 'number' },
    { 
      name: 'options', 
      title: 'Options', 
      type: 'array', 
      of: [
        {
          type: 'object',
          fields: [
            { name: 'optionLabel', title: 'Label', type: 'string' },
            { name: 'optionText', title: 'Text', type: 'string' },
            { name: 'isCorrect', title: 'Is Correct', type: 'boolean' }
          ]
        }
      ] 
    },
    { name: 'wordLimit', title: 'Word Limit', type: 'number' }
  ]
};

export const department = {
  name: 'department',
  title: 'Department',
  type: 'document',
  fields: [
    { name: 'name', title: 'Name', type: 'string' },
    { name: 'slug', title: 'Slug', type: 'slug', options: { source: 'name' } },
    { name: 'head', title: 'Head of Department', type: 'reference', to: [{ type: 'user' }] },
    { name: 'description', title: 'Description', type: 'text' }
  ]
}

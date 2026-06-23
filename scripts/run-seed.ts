import { createClient } from '@sanity/client';
import { seedData } from './seed';

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: '2023-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

async function seed() {
  console.log('Seeding database...');
  for (const doc of seedData.departments) {
    console.log(`Creating department: ${doc.name}`);
    await client.createOrReplace(doc);
  }
  for (const doc of seedData.users) {
    console.log(`Creating user: ${doc.name}`);
    await client.createOrReplace(doc);
  }
  for (const doc of seedData.courses) {
    console.log(`Creating course: ${doc.title}`);
    await client.createOrReplace(doc);
  }
  for (const doc of seedData.assignments) {
    console.log(`Creating assignment: ${doc.title}`);
    await client.createOrReplace(doc);
  }
  for (const doc of seedData.submissions) {
    console.log(`Creating submission: ${doc._id}`);
    await client.createOrReplace(doc as any);
  }
  for (const doc of seedData.notifications) {
    console.log(`Creating notification: ${doc._id}`);
    await client.createOrReplace(doc);
  }
  for (const doc of seedData.documents) {
    console.log(`Creating document: ${doc.title}`);
    await client.createOrReplace(doc);
  }
  console.log('Database seeded successfully!');
}

seed().catch(console.error);

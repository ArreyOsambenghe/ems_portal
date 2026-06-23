const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: 'd2ng4vgo',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
  token: 'skt42TWjn6yUyyivWGUjnsR4sJus2MIFPc2lULSH1ekxcoxer14QlshY5IoSkh6YJmmMwjcWkJodkLwe7nEqkrrSOSP0ZA5o9e58DgoFi3PZ7QhoSg5utn3AMTvJhddKcxK4jAo8qeoYVPGhBVkmG394wt9G4H5roLkCRde42Hi3N5uxwTe5skKBVWhapWiWPoN0yyrLOQD2KnlmbBjkAymk1UJNRDDRD05GNg5cGrrx8dTucCSRt2HjNQOCraJhjfabku5mEihNTEegYkTlHdt2EWUVzt5upYQunJkFulVb6Be9CVCxMX5OiLdd1iyD5guRdytqmDgBR9t0z9IKZP3ixnO2uyvUXsg9E2K0'
});

async function run() {
  try {
    const res = await client.fetch('*[_type == "user"][0]');
    console.log("Fetch success:", res);
  } catch (err) {
    console.error("Fetch Error:", err.message);
  }

  try {
    const createRes = await client.create({
      _type: 'user',
      name: 'Test',
      email: 'test@example.com',
      password: 'test',
      role: 'student'
    });
    console.log("Create success:", createRes);
  } catch (err) {
    console.error("Create Error:", err.message);
  }
}

run();

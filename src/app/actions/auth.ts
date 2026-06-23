'use server'

import { client } from '@/sanity/lib/client'

export async function registerUser(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const role = formData.get('role') as string
  const cv = formData.get('cv') as File

  if (!name || !email || !password || !role) {
    throw new Error('Missing required fields')
  }
  console.log("SANITY_API_TOKEN:", process.env.SANITY_API_TOKEN ? "Exists" : "Missing");

  const existingUser = await client.fetch(`*[_type == "user" && email == $email][0]`, { email })
  if (existingUser) {
    throw new Error('User already exists')
  }

  let cvAsset
  if (cv && cv.size > 0) {
    cvAsset = await client.assets.upload('file', cv, {
      filename: cv.name
    })
  }

  const newUser = await client.create({
    _type: 'user',
    name,
    email,
    password, // In a real app, hash this
    role,
    ...(cvAsset && { cv: { _type: 'file', asset: { _type: 'reference', _ref: cvAsset._id } } }),
    createdAt: new Date().toISOString()
  })

  return { success: true, userId: newUser._id }
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { registerUser } from '../actions/auth'

export default function RegisterPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  })
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const handleNext = () => setStep(s => s + 1)
  const handlePrev = () => setStep(s => s - 1)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = new FormData()
      data.append('name', formData.name)
      data.append('email', formData.email)
      data.append('password', formData.password)
      data.append('role', formData.role)
      if (cvFile) data.append('cv', cvFile)

      const res = await registerUser(data)
      if (res.success) {
        router.push('/login')
      }
    } catch (error) {
      console.error(error)
      alert('Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle>Register for EMS</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <Label>Name</Label>
                  <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                </div>
              </div>
            )}
            
            {step === 2 && (
              <div className="space-y-4">
                <Label>Upload CV (Optional)</Label>
                <Input type="file" onChange={e => setCvFile(e.target.files?.[0] || null)} />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <Label>Select Role</Label>
                <select 
                  className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                  value={formData.role} 
                  onChange={e => setFormData({...formData, role: e.target.value})}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}

            <div className="flex justify-between mt-6">
              {step > 1 && <Button type="button" variant="outline" onClick={handlePrev}>Back</Button>}
              {step < 3 ? (
                <Button type="submit" className="ml-auto">Next</Button>
              ) : (
                <Button type="submit" className="ml-auto" disabled={loading}>
                  {loading ? 'Registering...' : 'Complete'}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

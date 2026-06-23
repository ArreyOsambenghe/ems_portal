'use client'

import { useState } from 'react'
import { createAcademicEvent } from '@/app/actions/calendar'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function AdminAddEventModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    
    try {
      await createAcademicEvent({
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        startDate: new Date(formData.get('startDate') as string).toISOString(),
        endDate: new Date(formData.get('endDate') as string).toISOString(),
        type: formData.get('type') as string,
        visibility: formData.get('visibility') as string,
      })
      toast.success('Event created successfully')
      setIsOpen(false)
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
      >
        + Add Event
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card text-card-foreground p-6 rounded-lg shadow-lg max-w-md w-full relative">
        <button 
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          onClick={() => setIsOpen(false)}
        >
          &times;
        </button>
        
        <h3 className="text-xl font-bold mb-4">Add Academic Event</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input required name="title" type="text" className="w-full border rounded px-3 py-2 text-sm bg-background" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea name="description" className="w-full border rounded px-3 py-2 text-sm bg-background" rows={2}></textarea>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Start Date & Time</label>
              <input required name="startDate" type="datetime-local" className="w-full border rounded px-3 py-2 text-sm bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End Date & Time</label>
              <input required name="endDate" type="datetime-local" className="w-full border rounded px-3 py-2 text-sm bg-background" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Event Type</label>
              <select required name="type" className="w-full border rounded px-3 py-2 text-sm bg-background">
                <option value="general">General</option>
                <option value="holiday">Holiday</option>
                <option value="semester_start">Semester Start</option>
                <option value="semester_end">Semester End</option>
                <option value="registration">Registration Deadline</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Visibility</label>
              <select required name="visibility" className="w-full border rounded px-3 py-2 text-sm bg-background">
                <option value="all">All Users</option>
                <option value="student">Students Only</option>
                <option value="teacher">Teachers Only</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-medium disabled:opacity-50">
              {loading ? 'Creating...' : 'Create Event'}
            </button>
            <button type="button" onClick={() => setIsOpen(false)} className="flex-1 bg-transparent border py-2 rounded-md font-medium">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

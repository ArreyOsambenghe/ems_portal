'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { createAnnouncement, deleteAnnouncement } from '@/app/actions/announcements'
import { Megaphone, Plus, Trash2, MessageSquare, ChevronDown, ChevronUp, Users, BookOpen } from 'lucide-react'

interface Feedback {
  _key: string
  authorId: string
  authorName: string
  authorRole: string
  message: string
  createdAt: string
}

interface Announcement {
  _id: string
  title: string
  body: string
  targetRole: string
  allowFeedback: boolean
  publishedAt: string
  createdBy: { name: string }
  feedback: Feedback[]
}

export function AdminAnnouncementsClient({ announcements: initial }: { announcements: Announcement[] }) {
  const [announcements, setAnnouncements] = useState(initial)
  const [showForm, setShowForm] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    body: '',
    targetRole: 'all',
    allowFeedback: false,
  })

  const targetIcon = (role: string) => {
    if (role === 'student') return <BookOpen size={14} />
    if (role === 'teacher') return <Users size={14} />
    return <Megaphone size={14} />
  }

  const targetLabel = (role: string) => {
    if (role === 'student') return 'Students'
    if (role === 'teacher') return 'Teachers'
    return 'Everyone'
  }

  const targetColor = (role: string) => {
    if (role === 'student') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
    if (role === 'teacher') return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
    return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createAnnouncement(form)
      toast.success('Announcement sent!')
      setForm({ title: '', body: '', targetRole: 'all', allowFeedback: false })
      setShowForm(false)
      // Refresh – simplest is to reload page data; next.js revalidation will handle SSR updates
      window.location.reload()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this announcement? Recipients will not be notified.')) return
    setDeleting(id)
    try {
      await deleteAnnouncement(id)
      toast.success('Announcement deleted.')
      setAnnouncements(prev => prev.filter(a => a._id !== id))
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Megaphone className="text-blue-600" size={32} />
            Announcements
          </h1>
          <p className="text-muted-foreground mt-1">Broadcast messages to students, teachers, or everyone.</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={18} />
          New Announcement
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-card border rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-5">Create Announcement</h2>
          <form onSubmit={handleCreate} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Title</label>
              <input
                required
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Important: Semester Exam Schedule"
                className="w-full border rounded-lg px-4 py-2.5 bg-background focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Message</label>
              <textarea
                required
                rows={5}
                value={form.body}
                onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                placeholder="Write your announcement here..."
                className="w-full border rounded-lg px-4 py-2.5 bg-background focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold mb-1.5">Send To</label>
                <select
                  value={form.targetRole}
                  onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))}
                  className="w-full border rounded-lg px-4 py-2.5 bg-background text-sm"
                >
                  <option value="all">Everyone (Students + Teachers)</option>
                  <option value="student">Students Only</option>
                  <option value="teacher">Teachers Only</option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={form.allowFeedback}
                      onChange={e => setForm(f => ({ ...f, allowFeedback: e.target.checked }))}
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-checked:bg-blue-600 rounded-full transition-colors" />
                    <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold">Allow Replies</span>
                    <p className="text-xs text-muted-foreground">Recipients can send feedback</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors"
              >
                {submitting ? 'Sending...' : '📢 Send Announcement'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Announcements List */}
      {announcements.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Megaphone size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No announcements yet.</p>
          <p className="text-sm mt-1">Click "New Announcement" to send your first message.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map(a => {
            const isExpanded = expandedId === a._id
            const feedbackCount = a.feedback?.length || 0

            return (
              <div key={a._id} className="bg-card border rounded-xl shadow-sm overflow-hidden">
                {/* Card Header */}
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg">{a.title}</h3>
                        <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${targetColor(a.targetRole)}`}>
                          {targetIcon(a.targetRole)}
                          {targetLabel(a.targetRole)}
                        </span>
                        {a.allowFeedback && (
                          <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                            <MessageSquare size={12} />
                            Replies On
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{a.body}</p>
                      <p className="text-xs text-muted-foreground mt-3">
                        Sent by <strong>{a.createdBy?.name}</strong> · {format(new Date(a.publishedAt), 'MMM d, yyyy · h:mm a')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(a._id)}
                      disabled={deleting === a._id}
                      className="text-red-500 hover:text-red-700 disabled:opacity-40 p-1 rounded transition-colors shrink-0"
                      title="Delete announcement"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {/* Feedback toggle */}
                  {a.allowFeedback && (
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : a._id)}
                      className="mt-4 flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <MessageSquare size={15} />
                      {feedbackCount} {feedbackCount === 1 ? 'Reply' : 'Replies'}
                      {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  )}
                </div>

                {/* Feedback Panel */}
                {isExpanded && a.allowFeedback && (
                  <div className="border-t bg-muted/30 p-5 space-y-3">
                    {feedbackCount === 0 ? (
                      <p className="text-sm text-muted-foreground italic">No replies yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {a.feedback.map(fb => (
                          <div key={fb._key} className="bg-card border rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-sm">{fb.authorName}</span>
                              <span className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded capitalize text-muted-foreground">
                                {fb.authorRole}
                              </span>
                              <span className="text-xs text-muted-foreground ml-auto">
                                {format(new Date(fb.createdAt), 'MMM d, h:mm a')}
                              </span>
                            </div>
                            <p className="text-sm whitespace-pre-wrap">{fb.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

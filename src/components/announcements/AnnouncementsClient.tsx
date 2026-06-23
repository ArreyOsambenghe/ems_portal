'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { submitFeedback, markAnnouncementsViewed } from '@/app/actions/announcements'
import { Megaphone, MessageSquare, ChevronDown, ChevronUp, Send } from 'lucide-react'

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

interface CurrentUser {
  id: string
  name: string
  role: string
}

export function AnnouncementsClient({
  announcements: initial,
  currentUser,
}: {
  announcements: Announcement[]
  currentUser: CurrentUser
}) {
  const [announcements, setAnnouncements] = useState(initial)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState<string | null>(null)

  // Mark all as viewed on mount — clears the sidebar red dot
  useEffect(() => {
    markAnnouncementsViewed()
  }, [])

  const handleReply = async (announcementId: string) => {
    const message = (replyText[announcementId] || '').trim()
    if (!message) return toast.error('Reply cannot be empty')

    setSubmitting(announcementId)
    try {
      await submitFeedback(announcementId, message)
      toast.success('Reply sent!')

      // Optimistically add the reply to UI
      setAnnouncements(prev =>
        prev.map(a => {
          if (a._id !== announcementId) return a
          return {
            ...a,
            feedback: [
              ...(a.feedback || []),
              {
                _key: crypto.randomUUID(),
                authorId: currentUser.id,
                authorName: currentUser.name,
                authorRole: currentUser.role,
                message,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        })
      )
      setReplyText(prev => ({ ...prev, [announcementId]: '' }))
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSubmitting(null)
    }
  }

  if (announcements.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
          <Megaphone className="text-blue-600" size={30} /> Announcements
        </h1>
        <div className="text-center py-20 text-muted-foreground">
          <Megaphone size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No announcements yet.</p>
          <p className="text-sm mt-1">Check back later for updates from your institution.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <Megaphone className="text-blue-600" size={30} /> Announcements
      </h1>

      {announcements.map(a => {
        const isExpanded = expandedId === a._id
        const feedbackCount = a.feedback?.length || 0
        const hasReplied = a.feedback?.some(f => f.authorId === currentUser.id)

        return (
          <div key={a._id} className="bg-card border rounded-xl shadow-sm overflow-hidden">
            {/* Colored top strip */}
            <div className="h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />

            <div className="p-6">
              {/* Meta */}
              <div className="flex items-start justify-between gap-4 mb-1">
                <h2 className="text-xl font-bold leading-tight">{a.title}</h2>
                <time className="text-xs text-muted-foreground shrink-0 mt-1">
                  {format(new Date(a.publishedAt), 'MMM d, yyyy')}
                </time>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                From <strong>{a.createdBy?.name}</strong>
                {a.targetRole !== 'all' && (
                  <span className="ml-2 inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 capitalize">
                    {a.targetRole}s only
                  </span>
                )}
              </p>

              {/* Body */}
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{a.body}</p>

              {/* Replies toggle */}
              {a.allowFeedback && (
                <div className="mt-5 pt-4 border-t">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : a._id)}
                    className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    <MessageSquare size={15} />
                    {feedbackCount} {feedbackCount === 1 ? 'Reply' : 'Replies'}
                    {hasReplied && (
                      <span className="text-xs text-green-600 font-normal">(You replied)</span>
                    )}
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>

                  {isExpanded && (
                    <div className="mt-4 space-y-3">
                      {/* Existing replies */}
                      {feedbackCount > 0 && (
                        <div className="space-y-2">
                          {a.feedback.map(fb => (
                            <div
                              key={fb._key}
                              className={`rounded-lg p-3 text-sm ${
                                fb.authorId === currentUser.id
                                  ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                                  : 'bg-muted border border-border'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-xs">
                                  {fb.authorId === currentUser.id ? 'You' : fb.authorName}
                                </span>
                                <span className="text-[10px] capitalize text-muted-foreground px-1.5 py-0.5 bg-white dark:bg-gray-800 rounded border">
                                  {fb.authorRole}
                                </span>
                                <span className="text-[10px] text-muted-foreground ml-auto">
                                  {format(new Date(fb.createdAt), 'MMM d, h:mm a')}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap">{fb.message}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply input */}
                      <div className="flex gap-2">
                        <textarea
                          rows={2}
                          placeholder="Write your reply..."
                          value={replyText[a._id] || ''}
                          onChange={e => setReplyText(prev => ({ ...prev, [a._id]: e.target.value }))}
                          className="flex-1 border rounded-lg px-3 py-2 text-sm bg-background focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        />
                        <button
                          onClick={() => handleReply(a._id)}
                          disabled={submitting === a._id || !(replyText[a._id] || '').trim()}
                          className="flex items-center gap-1.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg font-semibold text-sm transition-colors"
                        >
                          <Send size={14} />
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

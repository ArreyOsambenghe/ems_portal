'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, Info, FileText, Star, AlertCircle, Megaphone, MessageSquare, ChevronRight } from 'lucide-react'
import { markNotificationRead } from '@/app/actions/notifications'
import { format } from 'date-fns'

interface Notification {
  _id: string
  title?: string
  message: string
  type: string
  isRead: boolean
  read?: boolean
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
  feedback: any[]
}

export function NotificationsClient({
  initialNotifications,
  announcements = [],
  role,
}: {
  initialNotifications: Notification[]
  announcements?: Announcement[]
  role?: string
}) {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [filter, setFilter] = useState<'all' | 'announcement' | 'other'>('all')
  const router = useRouter()

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id)
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n))
      router.refresh()
    } catch (err) {
      console.error(err)
    }
  }

  const isUnread = (n: Notification) => !n.isRead && !n.read

  const announcementNotifs = notifications.filter(n => n.type === 'announcement')
  const otherNotifs = notifications.filter(n => n.type !== 'announcement')

  const visibleNotifs =
    filter === 'announcement' ? announcementNotifs
    : filter === 'other' ? otherNotifs
    : notifications

  const getIcon = (type: string) => {
    switch (type) {
      case 'assignment': return <FileText size={18} className="text-blue-500" />
      case 'grade': return <Star size={18} className="text-yellow-500" />
      case 'announcement': return <Megaphone size={18} className="text-green-500" />
      default: return <AlertCircle size={18} className="text-red-500" />
    }
  }

  const unreadCount = notifications.filter(n => isUnread(n)).length

  return (
    <div className="space-y-8">

      {/* ── Announcements section ── */}
      {announcements.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Megaphone size={20} className="text-blue-600" />
              Latest Announcements
            </h2>
            <Link
              href={`/${role}/announcements`}
              className="flex items-center gap-1 text-sm text-blue-600 hover:underline font-semibold"
            >
              View All <ChevronRight size={14} />
            </Link>
          </div>

          <div className="space-y-3">
            {announcements.slice(0, 3).map(a => (
              <div key={a._id} className="bg-card border rounded-xl overflow-hidden shadow-sm">
                <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        From <strong>{a.createdBy?.name}</strong> · {format(new Date(a.publishedAt), 'MMM d, yyyy')}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2 whitespace-pre-wrap">
                        {a.body}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t">
                    {a.allowFeedback ? (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageSquare size={12} />
                        {a.feedback?.length || 0} {(a.feedback?.length || 0) === 1 ? 'reply' : 'replies'}
                      </span>
                    ) : (
                      <span />
                    )}
                    <Link
                      href={`/${role}/announcements`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {a.allowFeedback ? 'Read & Reply →' : 'Read more →'}
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {announcements.length > 3 && (
              <Link
                href={`/${role}/announcements`}
                className="block text-center text-sm text-blue-600 hover:underline font-medium py-2"
              >
                +{announcements.length - 3} more announcements →
              </Link>
            )}
          </div>
        </section>
      )}

      {/* ── Activity / Notifications section ── */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Activity
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </h2>

          <div className="flex gap-2">
            {(['all', 'announcement', 'other'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  filter === f
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-background text-muted-foreground border-border hover:border-blue-400'
                }`}
              >
                {f === 'all' ? 'All' : f === 'announcement' ? 'Announcements' : 'Other'}
              </button>
            ))}
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            {visibleNotifs.length === 0 ? (
              <div className="p-8 text-muted-foreground text-center">
                <Info size={32} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium">No notifications here.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {visibleNotifs.map(n => (
                  <li
                    key={n._id}
                    className={`p-4 flex items-start gap-4 transition-colors ${
                      isUnread(n) ? 'bg-blue-50/40 dark:bg-blue-900/10' : 'opacity-70'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">{getIcon(n.type)}</div>
                    <div className="flex-1 min-w-0">
                      {n.title && (
                        <p className={`text-sm font-semibold mb-0.5 ${isUnread(n) ? '' : 'text-muted-foreground'}`}>
                          {n.title}
                        </p>
                      )}
                      <p className={`text-sm ${isUnread(n) ? '' : 'text-muted-foreground'}`}>{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {isUnread(n) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleMarkRead(n._id)}
                        className="shrink-0 gap-1.5 text-xs"
                      >
                        <Check size={14} /> Mark Read
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

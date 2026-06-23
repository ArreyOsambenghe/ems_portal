'use client'

import { CalendarEvent } from '@/lib/calendarUtils'
import Link from 'next/link'
import { format, differenceInMinutes, isPast } from 'date-fns'
import SessionCountdown from '@/components/SessionCountdown'

type Props = {
  event: CalendarEvent
  role: 'student' | 'teacher' | 'admin'
  onClose: () => void
}

export function EventDetailModal({ event, role, onClose }: Props) {
  const isNow = new Date() >= event.start && new Date() <= event.end
  const minsToStart = differenceInMinutes(event.start, new Date())

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-card text-card-foreground p-6 rounded-lg shadow-lg max-w-md w-full relative">
        <button 
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          &times;
        </button>
        
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <span 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: event.color }} 
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {event.type}
            </span>
          </div>
          <h3 className="text-xl font-bold">{event.title}</h3>
          {event.resource.courseCode && (
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {event.resource.courseCode} - {event.resource.courseTitle}
            </p>
          )}
        </div>
        
        <div className="space-y-3 mb-6 text-sm">
          <p>
            <span className="font-semibold">Start:</span> {format(event.start, 'PPP p')}
          </p>
          {event.type !== 'assignment' && (
            <p>
              <span className="font-semibold">End:</span> {format(event.end, 'PPP p')}
            </p>
          )}
          
          {event.status && (
            <p>
              <span className="font-semibold">Status:</span>{' '}
              <span className="capitalize px-2 py-0.5 rounded text-xs bg-gray-100 dark:bg-gray-800 border">
                {event.status}
              </span>
            </p>
          )}

          {event.type === 'session' && event.resource.teacherName && (
            <p><span className="font-semibold">Teacher:</span> {event.resource.teacherName}</p>
          )}

          {event.type === 'session' && event.status === 'scheduled' && (
            <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
              <SessionCountdown scheduledAt={event.start.toISOString()} />
            </div>
          )}

          {event.type === 'assignment' && event.resource.maxScore && (
            <p><span className="font-semibold">Max Score:</span> {event.resource.maxScore}</p>
          )}

          {event.type === 'academic' && event.resource.description && (
            <p className="mt-2 text-muted-foreground">{event.resource.description}</p>
          )}
        </div>

        <div className="flex gap-3">
          {/* Action buttons based on Role & Event Type */}
          
          {/* EXAM ACTIONS */}
          {event.type === 'exam' && role === 'student' && event.status === 'approved' && isNow && (
            <Link href={`/student/exams/${event.id}/take`} className="flex-1 text-center bg-blue-600 text-white hover:bg-blue-700 py-2 rounded-md font-medium">
              Take Exam
            </Link>
          )}
          {event.type === 'exam' && role === 'student' && (!isNow || event.status !== 'approved') && (
            <button disabled className="flex-1 text-center bg-gray-300 text-gray-500 py-2 rounded-md font-medium cursor-not-allowed">
              {isPast(event.end) ? 'Exam Ended' : 'Not Available Yet'}
            </button>
          )}
          {event.type === 'exam' && role === 'teacher' && (
            <Link href={`/teacher/exams/${event.id}`} className="flex-1 text-center bg-secondary text-secondary-foreground hover:bg-secondary/80 py-2 rounded-md font-medium">
              View Submissions
            </Link>
          )}
          {event.type === 'exam' && role === 'admin' && (
            <Link href={`/admin/exams/${event.id}`} className="flex-1 text-center bg-secondary text-secondary-foreground hover:bg-secondary/80 py-2 rounded-md font-medium">
              Review Exam
            </Link>
          )}

          {/* ASSIGNMENT ACTIONS */}
          {event.type === 'assignment' && role === 'student' && (
            <Link href={`/student/assignments/${event.id}`} className="flex-1 text-center bg-blue-600 text-white hover:bg-blue-700 py-2 rounded-md font-medium">
              Submit Assignment
            </Link>
          )}
          {event.type === 'assignment' && role === 'teacher' && (
            <Link href={`/teacher/assignments/${event.id}`} className="flex-1 text-center bg-secondary text-secondary-foreground hover:bg-secondary/80 py-2 rounded-md font-medium">
              View Submissions
            </Link>
          )}

          {/* SESSION ACTIONS */}
          {event.type === 'session' && role === 'student' && (
            <Link 
              href={`/student/sessions/${event.id}`} 
              className={`flex-1 text-center py-2 rounded-md font-medium ${event.status === 'live' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-300 text-gray-500 pointer-events-none'}`}
            >
              {event.status === 'live' ? 'Join Class' : 'Not Live Yet'}
            </Link>
          )}
          {event.type === 'session' && role === 'teacher' && (
            <Link 
              href={`/teacher/sessions/${event.id}`} 
              className={`flex-1 text-center py-2 rounded-md font-medium ${(event.status === 'scheduled' && minsToStart <= 10) || event.status === 'live' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}
            >
              {event.status === 'live' ? 'Join Class' : (minsToStart <= 10 ? 'Launch Class' : 'View Details')}
            </Link>
          )}
          {event.type === 'session' && role === 'admin' && (
            <Link href={`/admin/sessions/${event.id}`} className="flex-1 text-center bg-secondary text-secondary-foreground hover:bg-secondary/80 py-2 rounded-md font-medium">
              View Details
            </Link>
          )}

          <button onClick={onClose} className="flex-1 bg-transparent border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 py-2 rounded-md font-medium">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export type CalendarEvent = {
  id: string
  title: string
  start: Date
  end: Date
  type: "exam" | "assignment" | "session" | "academic"
  status?: string
  color: string
  resource: {
    courseCode?: string
    courseTitle?: string
    meetingUrl?: string
    description?: string
    teacherName?: string
    maxScore?: number
    subType?: string
    hasAttempted?: boolean
  }
}

export function mapEventsToCalendar(data: any): CalendarEvent[] {
  const events: CalendarEvent[] = []

  // Map Exams
  if (data.exams) {
    data.exams.forEach((exam: any) => {
      const start = new Date(exam.scheduledAt)
      const end = new Date(start.getTime() + (exam.duration || 60) * 60000)
      
      const isToday = new Date().toDateString() === start.toDateString()
      const isLive = new Date() >= start && new Date() <= end
      const color = (isToday || isLive) ? '#DC2626' : '#EF4444' // Bright red if today/live, else red

      events.push({
        id: exam._id,
        title: `Exam: ${exam.title}`,
        start,
        end,
        type: 'exam',
        status: exam.status,
        color,
        resource: {
          courseCode: exam.course?.code,
          courseTitle: exam.course?.title,
          hasAttempted: exam.hasAttempted
        }
      })
    })
  }

  // Map Assignments
  if (data.assignments) {
    data.assignments.forEach((assignment: any) => {
      const start = new Date(assignment.dueDate)
      const end = new Date(start.getTime() + 60 * 60000) // 1 hour duration for UI display purposes
      
      events.push({
        id: assignment._id,
        title: `Due: ${assignment.title}`,
        start,
        end,
        type: 'assignment',
        color: '#F97316', // Orange
        resource: {
          courseCode: assignment.course?.code,
          courseTitle: assignment.course?.title,
          maxScore: assignment.maxScore
        }
      })
    })
  }

  // Map Live Sessions
  if (data.sessions) {
    data.sessions.forEach((session: any) => {
      const start = new Date(session.scheduledAt)
      const end = new Date(start.getTime() + (session.duration || 60) * 60000)
      
      let color = '#3B82F6' // Blue (Scheduled)
      if (session.status === 'live') color = '#22C55E' // Green (Live)
      if (session.status === 'ended') color = '#6B7280' // Gray (Ended)
      if (session.status === 'cancelled') color = '#EF4444' // Red (Cancelled)

      events.push({
        id: session._id,
        title: `Class: ${session.title}`,
        start,
        end,
        type: 'session',
        status: session.status,
        color,
        resource: {
          courseCode: session.course?.code,
          courseTitle: session.course?.title,
          meetingUrl: session.meetingUrl,
          teacherName: session.teacher?.name
        }
      })
    })
  }

  // Map Academic Events
  if (data.academicEvents) {
    data.academicEvents.forEach((event: any) => {
      let color = '#6B7280' // default Gray
      if (event.type === 'holiday') color = '#8B5CF6' // Purple
      if (event.type === 'semester_start' || event.type === 'semester_end') color = '#06B6D4' // Cyan

      events.push({
        id: event._id,
        title: event.title,
        start: new Date(event.startDate),
        end: new Date(event.endDate),
        type: 'academic',
        color,
        resource: {
          description: event.description,
          subType: event.type
        }
      })
    })
  }

  return events
}

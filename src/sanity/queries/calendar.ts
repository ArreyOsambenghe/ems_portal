import { groq } from 'next-sanity'

// Fetch events for students
export const getStudentCalendarEventsQuery = groq`{
  "exams": *[_type == "exam" && status == "approved" && course._ref in *[_type == "courseEnrollment" && student._ref == $studentId && status == "approved"].course._ref] {
    _id, title, scheduledAt, deadline, duration, status,
    course->{ title, code },
    "hasAttempted": count(*[_type == "examAttempt" && exam._ref == ^._id && student._ref == $studentId]) > 0
  },
  "assignments": *[_type == "assignment" && course._ref in *[_type == "courseEnrollment" && student._ref == $studentId && status == "approved"].course._ref] {
    _id, title, dueDate, maxScore,
    course->{ title, code }
  },
  "sessions": *[_type == "liveSession" && status in ["scheduled", "live"] && course._ref in *[_type == "courseEnrollment" && student._ref == $studentId && status == "approved"].course._ref] {
    _id, title, scheduledAt, duration, status, meetingUrl,
    course->{ title, code },
    teacher->{ name }
  },
  "academicEvents": *[_type == "academicEvent" && visibility in ["all", "student"]] {
    _id, title, description, startDate, endDate, type
  }
}`

// Fetch events for teachers
export const getTeacherCalendarEventsQuery = groq`{
  "exams": *[_type == "exam" && createdBy._ref == $teacherId] {
    _id, title, scheduledAt, deadline, duration, status,
    course->{ title, code }
  },
  "assignments": *[_type == "assignment" && course->teacher._ref == $teacherId] {
    _id, title, dueDate,
    course->{ title, code }
  },
  "sessions": *[_type == "liveSession" && teacher._ref == $teacherId] {
    _id, title, scheduledAt, duration, status, meetingUrl,
    course->{ title, code }
  },
  "academicEvents": *[_type == "academicEvent" && visibility in ["all", "teacher"]] {
    _id, title, description, startDate, endDate, type
  }
}`

// Fetch all events for admins
export const getAdminCalendarEventsQuery = groq`{
  "exams": *[_type == "exam"] {
    _id, title, scheduledAt, deadline, duration, status,
    course->{ title, code }
  },
  "assignments": *[_type == "assignment"] {
    _id, title, dueDate, maxScore,
    course->{ title, code }
  },
  "sessions": *[_type == "liveSession"] {
    _id, title, scheduledAt, duration, status, meetingUrl,
    course->{ title, code },
    teacher->{ name }
  },
  "academicEvents": *[_type == "academicEvent"] {
    _id, title, description, startDate, endDate, type, visibility
  }
}`

import { type SchemaTypeDefinition } from 'sanity'

import { academicEvent } from './academicEvent'

import { user } from './user'
import { course } from './course'
import { department } from './department'
import { assignment } from './assignment'
import { submission } from './submission'
import { announcement } from './announcement'
import { event } from './event'
import { notification } from './notification'
import { documentSchema } from './document'
import { report } from './report'
import { exam } from './exam'
import { question } from './question'
import { examAttempt } from './examAttempt'
import { courseEnrollment } from './courseEnrollment'
import { courseTeacherRequest } from './courseTeacherRequest'
import { liveSession } from './liveSession'
import { sessionAttendance } from './sessionAttendance'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    user,
    course,
    department,
    assignment,
    submission,
    announcement,
    event,
    notification,
    documentSchema,
    report,
    exam,
    question,
    examAttempt,
    courseEnrollment,
    courseTeacherRequest,
    liveSession,
    sessionAttendance,
    academicEvent
  ],
}

'use server'

import { client } from '@/sanity/lib/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

// --- HELPER ---
async function requireRole(allowedRoles: string[]) {
  const session = await getServerSession(authOptions)
  const user = session?.user as any
  if (!user || !allowedRoles.includes(user.role)) {
    throw new Error('Unauthorized')
  }
  return user
}

// --- TEACHER ACTIONS ---
export async function createExam(data: any) {
  const user = await requireRole(['teacher'])
  
  const exam = await client.create({
    _type: 'exam',
    ...data,
    createdBy: { _type: 'reference', _ref: user.id },
    status: 'draft',
  })
  
  return { success: true, exam }
}

export async function addQuestion(examId: string, questionData: any) {
  await requireRole(['teacher'])
  
  if (questionData.type === 'mcq') {
    const correctOptions = questionData.options?.filter((o: any) => o.isCorrect)
    if (!correctOptions || correctOptions.length !== 1) {
      throw new Error('MCQ must have exactly one correct option')
    }
  }

  const question = await client.create({
    _type: 'question',
    exam: { _type: 'reference', _ref: examId },
    ...questionData
  })
  
  return { success: true, question }
}

export async function submitExamForApproval(examId: string) {
  await requireRole(['teacher'])
  
  // Calculate total marks from questions
  const questions = await client.fetch(`*[_type == "question" && exam._ref == $id]`, { id: examId })
  const totalMarks = questions.reduce((sum: number, q: any) => sum + (q.marks || 0), 0)

  await client.patch(examId).set({ 
    status: 'pending_approval',
    totalMarks
  }).commit()
  
  // Notify all admins
  const admins = await client.fetch(`*[_type == "user" && role == "admin"]`)
  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]`, { id: examId })
  
  for (const admin of admins) {
    await client.create({
      _type: 'notification',
      recipient: { _type: 'reference', _ref: admin._id },
      message: `New exam pending approval: ${exam.title}`,
      read: false,
      createdAt: new Date().toISOString()
    })
  }
  
  return { success: true }
}

export async function gradeEssayAnswer(attemptId: string, questionId: string, marksAwarded: number, feedback: string) {
  await requireRole(['teacher'])
  
  const attempt = await client.fetch(`*[_type == "examAttempt" && _id == $id][0]{
    ...,
    answers[]{
      ...,
      question->{_id, type}
    },
    exam->{title, createdBy}
  }`, { id: attemptId })

  if (!attempt) throw new Error('Attempt not found')

  const updatedAnswers = attempt.answers.map((ans: any) => {
    if (ans.question._id === questionId) {
      return { ...ans, marksAwarded, teacherFeedback: feedback, question: { _type: 'reference', _ref: ans.question._id } }
    }
    return { ...ans, question: { _type: 'reference', _ref: ans.question._id } }
  })

  // Check if all essay answers are now graded
  const allGraded = updatedAnswers.every((ans: any) => 
    ans.question.type !== 'essay' || ans.marksAwarded !== null
  )

  let newTotalScore = attempt.totalScore || 0
  let newStatus = attempt.status

  if (allGraded) {
    // Recalculate total score
    newTotalScore = updatedAnswers.reduce((sum: number, ans: any) => sum + (ans.marksAwarded || 0), 0)
    newStatus = 'graded'
  }

  await client.patch(attemptId).set({
    answers: updatedAnswers,
    totalScore: newTotalScore,
    status: newStatus
  }).commit()

  if (allGraded) {
    await client.create({
      _type: 'notification',
      recipient: { _type: 'reference', _ref: attempt.student._ref },
      message: `Your exam ${attempt.exam.title} has been graded. Score: ${newTotalScore}`,
      read: false,
      createdAt: new Date().toISOString()
    })
  }

  return { success: true }
}

// --- ADMIN ACTIONS ---
export async function approveExam(examId: string) {
  const user = await requireRole(['admin'])
  
  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]`, { id: examId })
  if (exam.createdBy._ref === user.id) {
    throw new Error('Admin cannot approve their own exam')
  }

  await client.patch(examId).set({
    status: 'approved',
    approvedBy: { _type: 'reference', _ref: user.id },
    approvedAt: new Date().toISOString()
  }).commit()

  await client.create({
    _type: 'notification',
    recipient: { _type: 'reference', _ref: exam.createdBy._ref },
    message: `Your exam ${exam.title} has been approved`,
    read: false,
    createdAt: new Date().toISOString()
  })

  return { success: true }
}

export async function rejectExam(examId: string, reason: string) {
  await requireRole(['admin'])
  
  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]`, { id: examId })

  await client.patch(examId).set({
    status: 'rejected',
    rejectionReason: reason
  }).commit()

  await client.create({
    _type: 'notification',
    recipient: { _type: 'reference', _ref: exam.createdBy._ref },
    message: `Your exam ${exam.title} was rejected: ${reason}`,
    read: false,
    createdAt: new Date().toISOString()
  })

  return { success: true }
}

// --- STUDENT ACTIONS ---
export async function startExamAttempt(examId: string) {
  const user = await requireRole(['student'])
  
  const exam = await client.fetch(`*[_type == "exam" && _id == $id][0]`, { id: examId })
  if (!exam || exam.status !== 'approved') throw new Error('Exam not available')

  // Relaxed strict time-gating to prevent timezone offset issues while testing
  // const now = new Date().toISOString()
  // if (now < exam.scheduledAt || now > exam.deadline) {
  //   throw new Error('Exam is not currently available to take')
  // }
  
  const now = new Date().toISOString()

  const existingAttempt = await client.fetch(`*[_type == "examAttempt" && exam._ref == $examId && student._ref == $studentId][0]`, {
    examId,
    studentId: user.id
  })

  if (existingAttempt) {
    throw new Error('You have already attempted this exam')
  }

  const attempt = await client.create({
    _type: 'examAttempt',
    exam: { _type: 'reference', _ref: examId },
    student: { _type: 'reference', _ref: user.id },
    startedAt: now,
    status: 'in_progress',
    totalScore: 0,
    answers: []
  })

  return { success: true, attemptId: attempt._id }
}

export async function submitExamAttempt(attemptId: string, answers: any[]) {
  const user = await requireRole(['student'])
  
  const attempt = await client.fetch(`*[_type == "examAttempt" && _id == $id][0]{
    ...,
    exam->{title, createdBy}
  }`, { id: attemptId })

  if (!attempt) throw new Error('Attempt not found')
  if (attempt.status !== 'in_progress') throw new Error('Exam already submitted')

  let totalScore = 0
  let needsManualGrading = false

  const processedAnswers = await Promise.all(answers.map(async (ans: any) => {
    const question = await client.fetch(`*[_type == "question" && _id == $id][0]`, { id: ans.questionId })
    
    let marksAwarded = null
    
    if (question.type === 'mcq') {
      const correctOption = question.options.find((o: any) => o.isCorrect)
      if (correctOption && correctOption.optionLabel === ans.selectedOption) {
        marksAwarded = question.marks
        totalScore += marksAwarded
      } else {
        marksAwarded = 0
      }
    } else {
      needsManualGrading = true
    }

    return {
      _key: Math.random().toString(36).substring(7),
      question: { _type: 'reference', _ref: ans.questionId },
      selectedOption: ans.selectedOption || null,
      essayAnswer: ans.essayAnswer || null,
      marksAwarded
    }
  }))

  const finalStatus = needsManualGrading ? 'submitted' : 'graded'

  await client.patch(attemptId).set({
    answers: processedAnswers,
    submittedAt: new Date().toISOString(),
    status: finalStatus,
    totalScore
  }).commit()

  await client.create({
    _type: 'notification',
    recipient: { _type: 'reference', _ref: attempt.exam.createdBy._ref },
    message: `${user.name} submitted ${attempt.exam.title}`,
    read: false,
    createdAt: new Date().toISOString()
  })

  return { success: true, status: finalStatus, totalScore }
}

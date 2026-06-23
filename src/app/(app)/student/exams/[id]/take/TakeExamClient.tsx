'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { submitExamAttempt } from '@/app/actions/exam'
import { toast } from 'sonner'

import { ProctoringSetup } from '@/components/exam/ProctoringSetup'
import { ProctoringOverlay } from '@/components/exam/ProctoringOverlay'
import { ViolationWarningModal } from '@/components/exam/ViolationWarningModal'
import { TerminationScreen } from '@/components/exam/TerminationScreen'
import { useProctor } from '@/hooks/useProctor'

function ActiveExamPhase({ exam, questions, attemptId, handleAutoSubmit, processSubmit, isSubmitting }: any) {
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [timeLeft, setTimeLeft] = useState<number>(exam.duration * 60)

  // Proctoring Hook
  const proctor = useProctor(attemptId, () => handleAutoSubmit(true))

  // Timer Logic
  useEffect(() => {
    const storageKey = `exam_timer_${attemptId}`
    const savedTime = localStorage.getItem(storageKey)
    if (savedTime) {
      setTimeLeft(parseInt(savedTime, 10))
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          handleAutoSubmit(false)
          return 0
        }
        const newTime = prev - 1
        localStorage.setItem(storageKey, newTime.toString())
        return newTime
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [attemptId, handleAutoSubmit])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const handleSubmit = async () => {
    if (!confirm('Are you sure you want to submit your exam? You cannot change your answers afterward.')) return
    await processSubmit(answers)
  }

  const requestFullscreen = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {})
    }
  }

  if (proctor.proctorStatus === 'terminated') {
    return <TerminationScreen onAutoSubmit={() => handleAutoSubmit(true, answers)} />
  }

  return (
    <>
      <ProctoringOverlay 
        proctorStatus={proctor.proctorStatus} 
        warningCount={proctor.warningCount} 
        videoRef={proctor.videoRef} 
      />
      <ViolationWarningModal 
        violationType={proctor.lastViolation} 
        warningCount={proctor.warningCount} 
      />
      {/* Hidden proctoring video/canvas needed by hook */}
      <video ref={proctor.videoRef} style={{ display: 'none' }} autoPlay muted playsInline />
      <canvas ref={proctor.canvasRef} style={{ display: 'none' }} />

      <div className="max-w-4xl mx-auto space-y-6 pt-6">
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-950 p-4 shadow-sm border-b flex justify-between items-center rounded-b-lg">
          <div>
            <h1 className="text-2xl font-bold">{exam.title}</h1>
            <p className="text-sm text-gray-500">Do not refresh or leave this page.</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={requestFullscreen}>Fullscreen Mode</Button>
            <div className={`text-2xl font-mono font-bold px-4 py-2 rounded ${timeLeft < 300 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-800'}`}>
              {formatTime(timeLeft)}
            </div>
            <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 text-white">
              {isSubmitting ? 'Submitting...' : 'Submit Exam'}
            </Button>
          </div>
        </div>

        <div className="space-y-6 mt-6 pb-20">
          {questions.map((q: any, i: number) => (
            <Card key={q._id}>
              <CardHeader>
                <CardTitle className="text-lg">Q{i+1}: {q.questionText}</CardTitle>
                <div className="text-sm text-gray-500">[{q.marks} Marks]</div>
              </CardHeader>
              <CardContent>
                {q.type === 'mcq' && q.options && (
                  <div className="space-y-2">
                    {q.options.map((opt: any, j: number) => (
                      <label key={j} className="flex items-center gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                        <input 
                          type="radio" 
                          name={`q_${q._id}`} 
                          value={opt.optionLabel}
                          checked={answers[q._id]?.selectedOption === opt.optionLabel}
                          onChange={() => setAnswers(prev => ({...prev, [q._id]: { selectedOption: opt.optionLabel }}))}
                          className="w-5 h-5"
                        />
                        <span className="font-medium">{opt.optionLabel}.</span>
                        <span>{opt.optionText}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'essay' && (
                  <div className="space-y-2">
                    <textarea 
                      className="w-full h-40 p-4 border rounded focus:ring-2 focus:ring-blue-500"
                      placeholder="Type your answer here..."
                      value={answers[q._id]?.essayAnswer || ''}
                      onChange={e => setAnswers(prev => ({...prev, [q._id]: { essayAnswer: e.target.value }}))}
                    />
                    <div className="text-right text-sm text-gray-500">
                      Word Count: {(answers[q._id]?.essayAnswer || '').split(/\s+/).filter((w: string) => w.length > 0).length} / {q.wordLimit}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  )
}

export function TakeExamClient({ exam, questions, attemptId }: { exam: any, questions: any[], attemptId: string }) {
  const router = useRouter()
  const [phase, setPhase] = useState<'setup' | 'exam' | 'submitted'>('setup')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleStartExam = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {})
    }
    setPhase('exam')
  }

  const processSubmit = async (answers: Record<string, any>) => {
    setIsSubmitting(true)
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, ans]) => ({
        questionId,
        selectedOption: ans.selectedOption,
        essayAnswer: ans.essayAnswer
      }))
      
      await submitExamAttempt(attemptId, formattedAnswers)
      localStorage.removeItem(`exam_timer_${attemptId}`)
      toast.success('Exam submitted successfully!')
      setPhase('submitted')
      router.push(`/student/exams/${exam._id}/result`)
    } catch (e: any) {
      toast.error(e.message)
      setIsSubmitting(false)
    }
  }

  const handleAutoSubmit = async (isTermination: boolean = false, answers: Record<string, any> = {}) => {
    if (isTermination) {
      toast.error('Exam terminated. Auto-submitting...')
    } else {
      toast.error('Time is up! Auto-submitting your exam.')
    }
    await processSubmit(answers)
  }

  if (phase === 'setup') {
    return <ProctoringSetup onComplete={handleStartExam} />
  }

  if (phase === 'submitted') {
    return (
      <div className="max-w-2xl mx-auto mt-20 text-center space-y-4">
        <h1 className="text-3xl font-bold">Exam Submitted</h1>
        <p className="text-lg text-muted-foreground">Redirecting to results...</p>
      </div>
    )
  }

  return (
    <ActiveExamPhase 
      exam={exam} 
      questions={questions} 
      attemptId={attemptId} 
      handleAutoSubmit={handleAutoSubmit} 
      processSubmit={processSubmit} 
      isSubmitting={isSubmitting} 
    />
  )
}

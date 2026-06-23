'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { createExam, addQuestion, submitExamForApproval } from '@/app/actions/exam'
import { toast } from 'sonner'

export function CreateExamClient({ courses }: { courses: any[] }) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  
  // Step 1 State
  const [examId, setExamId] = useState<string | null>(null)
  const [examData, setExamData] = useState({
    title: '', description: '', course: '', type: 'mcq', duration: 60,
    scheduledAt: '', deadline: '', totalMarks: 100, passMark: 50
  })

  // Step 2 State
  const [questions, setQuestions] = useState<any[]>([])
  const [currentQuestion, setCurrentQuestion] = useState({
    type: 'mcq', questionText: '', marks: 10, wordLimit: 500,
    options: [
      { optionLabel: 'A', optionText: '', isCorrect: true },
      { optionLabel: 'B', optionText: '', isCorrect: false },
      { optionLabel: 'C', optionText: '', isCorrect: false },
      { optionLabel: 'D', optionText: '', isCorrect: false },
    ]
  })

  const handleCreateExam = async () => {
    try {
      const data = {
        ...examData,
        course: { _type: 'reference', _ref: examData.course }
      }
      const res = await createExam(data)
      if (res.success) {
        setExamId(res.exam._id)
        setStep(2)
        toast.success('Exam created. Now add questions.')
      }
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleAddQuestion = async () => {
    if (!examId) return
    try {
      const qData = {
        ...currentQuestion,
        order: questions.length + 1
      }
      const res = await addQuestion(examId, qData)
      if (res.success) {
        setQuestions([...questions, res.question])
        setCurrentQuestion({
          type: 'mcq', questionText: '', marks: 10, wordLimit: 500,
          options: [
            { optionLabel: 'A', optionText: '', isCorrect: true },
            { optionLabel: 'B', optionText: '', isCorrect: false },
            { optionLabel: 'C', optionText: '', isCorrect: false },
            { optionLabel: 'D', optionText: '', isCorrect: false },
          ]
        })
        toast.success('Question added')
      }
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleSubmitForApproval = async () => {
    if (!examId) return
    try {
      await submitExamForApproval(examId)
      toast.success('Exam submitted for approval')
      router.push('/teacher/exams')
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Create Exam (Step {step} of 3)</h1>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader><CardTitle>Exam Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input className="w-full border p-2 rounded" value={examData.title} onChange={e => setExamData({...examData, title: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea className="w-full border p-2 rounded" value={examData.description} onChange={e => setExamData({...examData, description: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Course</label>
              <select className="w-full border p-2 rounded" value={examData.course} onChange={e => setExamData({...examData, course: e.target.value})}>
                <option value="">Select Course...</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Scheduled At</label>
                <input type="datetime-local" className="w-full border p-2 rounded" value={examData.scheduledAt} onChange={e => setExamData({...examData, scheduledAt: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Deadline</label>
                <input type="datetime-local" className="w-full border p-2 rounded" value={examData.deadline} onChange={e => setExamData({...examData, deadline: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                <input type="number" className="w-full border p-2 rounded" value={examData.duration} onChange={e => setExamData({...examData, duration: Number(e.target.value)})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Pass Mark</label>
                <input type="number" className="w-full border p-2 rounded" value={examData.passMark} onChange={e => setExamData({...examData, passMark: Number(e.target.value)})} />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button onClick={handleCreateExam}>Next: Add Questions</Button>
          </CardFooter>
        </Card>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Added Questions ({questions.length})</CardTitle></CardHeader>
            <CardContent>
              {questions.map((q, i) => (
                <div key={i} className="p-3 border rounded mb-2 bg-gray-50 dark:bg-gray-900">
                  <div className="font-medium">Q{i + 1}: {q.questionText}</div>
                  <div className="text-sm text-gray-500">Type: {q.type} | Marks: {q.marks}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Add New Question</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select className="w-full border p-2 rounded" value={currentQuestion.type} onChange={e => setCurrentQuestion({...currentQuestion, type: e.target.value})}>
                  <option value="mcq">Multiple Choice (MCQ)</option>
                  <option value="essay">Essay</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Question Text</label>
                <textarea className="w-full border p-2 rounded" value={currentQuestion.questionText} onChange={e => setCurrentQuestion({...currentQuestion, questionText: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Marks</label>
                <input type="number" className="w-full border p-2 rounded" value={currentQuestion.marks} onChange={e => setCurrentQuestion({...currentQuestion, marks: Number(e.target.value)})} />
              </div>

              {currentQuestion.type === 'mcq' && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium mb-1">Options (Select the correct one)</label>
                  {currentQuestion.options.map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input 
                        type="radio" 
                        name="correctOption" 
                        checked={opt.isCorrect} 
                        onChange={() => {
                          const newOpts = [...currentQuestion.options]
                          newOpts.forEach(o => o.isCorrect = false)
                          newOpts[i].isCorrect = true
                          setCurrentQuestion({...currentQuestion, options: newOpts})
                        }} 
                      />
                      <span className="font-bold">{opt.optionLabel}.</span>
                      <input 
                        className="flex-1 border p-2 rounded" 
                        placeholder="Option text..."
                        value={opt.optionText}
                        onChange={e => {
                          const newOpts = [...currentQuestion.options]
                          newOpts[i].optionText = e.target.value
                          setCurrentQuestion({...currentQuestion, options: newOpts})
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {currentQuestion.type === 'essay' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Word Limit</label>
                  <input type="number" className="w-full border p-2 rounded" value={currentQuestion.wordLimit} onChange={e => setCurrentQuestion({...currentQuestion, wordLimit: Number(e.target.value)})} />
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(3)}>Skip / Finish Adding</Button>
              <Button onClick={handleAddQuestion}>Add Question</Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {step === 3 && (
        <Card>
          <CardHeader><CardTitle>Review & Submit</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p>You have created an exam titled <strong>{examData.title}</strong> with <strong>{questions.length}</strong> questions.</p>
            <p>Once submitted, it will be sent to the administration for approval. You will not be able to edit it.</p>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStep(2)}>Back to Questions</Button>
            <Button onClick={handleSubmitForApproval}>Submit for Approval</Button>
          </CardFooter>
        </Card>
      )}

    </div>
  )
}

'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function AdminExamsClient({ exams }: { exams: any[] }) {
  const [filter, setFilter] = useState('all')

  const filteredExams = exams.filter(e => filter === 'all' ? true : e.status === filter)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">All Exams / Tous les Examens</h1>
      </div>

      <div className="flex gap-2 mb-6 border-b pb-2 overflow-x-auto">
        {['all', 'pending_approval', 'approved', 'rejected', 'draft'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-t-lg font-medium transition-colors ${filter === f ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {f.replace('_', ' ').toUpperCase()}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredExams.map((exam: any) => (
          <Card key={exam._id} className="h-full flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl">{exam.title}</CardTitle>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  exam.status === 'approved' ? 'bg-green-100 text-green-800' :
                  exam.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  exam.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {exam.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="text-sm text-gray-500">Course: {exam.course?.title}</div>
              <div className="text-sm text-gray-500">Teacher: {exam.createdBy?.name}</div>
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col justify-end">
              <Link href={`/admin/exams/${exam._id}`} className="block mt-4">
                <Button variant="outline" className="w-full">Review Exam</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
        {filteredExams.length === 0 && (
          <p className="text-gray-500">No exams found for this filter.</p>
        )}
      </div>
    </div>
  )
}

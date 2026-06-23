'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { approveTeacherRequest, rejectTeacherRequest } from '@/app/actions/course'
import { toast } from 'sonner'

export function AdminTeacherRequestsClient({ requests }: { requests: any[] }) {
  const [processing, setProcessing] = useState<string | null>(null)

  const handleApprove = async (id: string) => {
    setProcessing(id)
    try {
      await approveTeacherRequest(id)
      toast.success('Assignment approved')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (id: string) => {
    if (!confirm('Are you sure you want to reject this request?')) return
    setProcessing(id)
    try {
      await rejectTeacherRequest(id)
      toast.success('Assignment rejected')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setProcessing(null)
    }
  }

  const pendingRequests = requests.filter(r => r.status === 'pending')
  const history = requests.filter(r => r.status !== 'pending')

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Teacher Course Requests</h1>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Pending Approvals ({pendingRequests.length})</h2>
        {pendingRequests.length === 0 ? (
          <p className="text-gray-500">No pending teacher assignment requests.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pendingRequests.map((req: any) => (
              <Card key={req._id} className="border-l-4 border-blue-500">
                <CardHeader>
                  <CardTitle className="text-lg">{req.teacher?.name}</CardTitle>
                  <p className="text-sm text-gray-500">{req.teacher?.email}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded">
                    <p className="font-medium">Course: {req.course?.title}</p>
                    <p className="text-sm text-gray-500">Requested: {new Date(req.requestedAt).toLocaleString()}</p>
                    {req.course?.assignedTeacher && (
                      <p className="text-xs text-red-500 font-semibold mt-2">
                        ⚠️ This course is currently assigned to: {req.course.assignedTeacher.name}
                      </p>
                    )}
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="destructive" 
                      onClick={() => handleReject(req._id)}
                      disabled={processing === req._id}
                    >
                      Reject
                    </Button>
                    <Button 
                      className="bg-green-600 hover:bg-green-700 text-white" 
                      onClick={() => handleApprove(req._id)}
                      disabled={processing === req._id}
                    >
                      Approve & Assign
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold mt-10">Recent History</h2>
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b">
              <tr>
                <th className="p-4">Teacher</th>
                <th className="p-4">Course</th>
                <th className="p-4">Requested At</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((req: any) => (
                <tr key={req._id} className="border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="p-4 font-medium">{req.teacher?.name}</td>
                  <td className="p-4">{req.course?.title}</td>
                  <td className="p-4">{new Date(req.requestedAt).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${req.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {req.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr><td colSpan={4} className="p-4 text-center text-gray-500">No history available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

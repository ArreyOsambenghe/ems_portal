'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { overrideFlag, disqualifyAttempt } from '@/app/actions/proctor'

interface Attempt {
  _id: string
  warningCount: number
  flagged: boolean
  proctorStatus: string
  status: string
  proctorLog: Array<{ type: string, timestamp: string, count: number, snapshotBase64?: string }>
  student: { _id: string, name: string, email: string }
}

export function ProctorReviewClient({ exam, attempts }: { exam: any, attempts: Attempt[] }) {
  const [localAttempts, setLocalAttempts] = useState(attempts)
  const [expandedAttempt, setExpandedAttempt] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      clean: 'bg-green-100 text-green-700',
      warned: 'bg-yellow-100 text-yellow-700',
      flagged: 'bg-orange-100 text-orange-700',
      terminated: 'bg-red-100 text-red-700',
      disqualified: 'bg-red-900/20 text-red-900',
    }
    return map[status] || 'bg-gray-100 text-gray-700'
  }

  const handleOverride = async (attemptId: string) => {
    setLoading(attemptId)
    try {
      await overrideFlag(attemptId)
      toast.success('Attempt cleared — marked as clean.')
      setLocalAttempts(prev => prev.map(a => 
        a._id === attemptId ? { ...a, flagged: false, proctorStatus: 'clean' } : a
      ))
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(null)
    }
  }

  const handleDisqualify = async (attemptId: string) => {
    if (!confirm('Are you sure you want to disqualify this attempt? The student will be notified.')) return
    setLoading(attemptId)
    try {
      await disqualifyAttempt(attemptId)
      toast.success('Attempt disqualified. Student notified.')
      setLocalAttempts(prev => prev.map(a => 
        a._id === attemptId ? { ...a, status: 'disqualified', proctorStatus: 'terminated' } : a
      ))
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(null)
    }
  }

  const getViolationSummary = (log: Attempt['proctorLog']) => {
    const summary: Record<string, { count: number, first: string }> = {}
    log?.forEach(entry => {
      if (!summary[entry.type]) {
        summary[entry.type] = { count: 0, first: entry.timestamp }
      }
      summary[entry.type].count++
      if (new Date(entry.timestamp) < new Date(summary[entry.type].first)) {
        summary[entry.type].first = entry.timestamp
      }
    })
    return summary
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Proctor Review</h1>
        <p className="text-muted-foreground mt-1">Exam: <span className="font-semibold">{exam.title}</span> — {exam.course?.title}</p>
      </div>

      <div className="flex gap-4 text-sm">
        <div className="bg-card border rounded-lg p-4 flex-1 text-center">
          <div className="text-2xl font-bold">{localAttempts.length}</div>
          <div className="text-muted-foreground">Total Attempts</div>
        </div>
        <div className="bg-card border rounded-lg p-4 flex-1 text-center">
          <div className="text-2xl font-bold text-orange-600">{localAttempts.filter(a => a.flagged).length}</div>
          <div className="text-muted-foreground">Flagged</div>
        </div>
        <div className="bg-card border rounded-lg p-4 flex-1 text-center">
          <div className="text-2xl font-bold text-red-600">{localAttempts.filter(a => a.status === 'disqualified').length}</div>
          <div className="text-muted-foreground">Disqualified</div>
        </div>
      </div>

      {localAttempts.length === 0 ? (
        <p className="text-muted-foreground">No attempts yet.</p>
      ) : (
        <div className="space-y-4">
          {localAttempts.map(attempt => {
            const violations = getViolationSummary(attempt.proctorLog || [])
            const isExpanded = expandedAttempt === attempt._id
            const snapshots = (attempt.proctorLog || []).filter(l => l.snapshotBase64)

            return (
              <div key={attempt._id} className="bg-card border rounded-lg overflow-hidden">
                {/* Header Row */}
                <div className="flex items-center gap-4 p-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{attempt.student?.name}</span>
                      {attempt.flagged && (
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">🚩 FLAGGED</span>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">{attempt.student?.email}</div>
                  </div>
                  
                  <div className="text-center">
                    <div className={`text-lg font-bold ${attempt.warningCount >= 3 ? 'text-red-600' : 'text-gray-700'}`}>
                      {attempt.warningCount} ⚠️
                    </div>
                    <div className="text-xs text-muted-foreground">warnings</div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusBadge(attempt.proctorStatus)}`}>
                    {attempt.proctorStatus}
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setExpandedAttempt(isExpanded ? null : attempt._id)}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {isExpanded ? 'Collapse' : 'Review'}
                    </button>
                    {attempt.flagged && attempt.status !== 'disqualified' && (
                      <>
                        <button
                          onClick={() => handleOverride(attempt._id)}
                          disabled={loading === attempt._id}
                          className="text-sm text-green-600 hover:underline disabled:opacity-50"
                        >
                          Override — Mark as Clean
                        </button>
                        <button
                          onClick={() => handleDisqualify(attempt._id)}
                          disabled={loading === attempt._id}
                          className="text-sm text-red-600 hover:underline disabled:opacity-50"
                        >
                          Confirm Flag — Disqualify
                        </button>
                      </>
                    )}
                    {attempt.status === 'disqualified' && (
                      <span className="text-xs font-bold text-red-900 bg-red-100 px-2 py-1 rounded">DISQUALIFIED</span>
                    )}
                  </div>
                </div>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t p-4 space-y-4">
                    {/* Violation Table */}
                    <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Violation Breakdown</h3>
                    {Object.keys(violations).length > 0 ? (
                      <table className="w-full text-sm border rounded overflow-hidden">
                        <thead className="bg-muted">
                          <tr>
                            <th className="text-left p-2 font-semibold">Type</th>
                            <th className="text-left p-2 font-semibold">Count</th>
                            <th className="text-left p-2 font-semibold">First Occurrence</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(violations).map(([type, data]) => (
                            <tr key={type} className="border-t">
                              <td className="p-2 capitalize font-medium">{type.replace('_', ' ')}</td>
                              <td className="p-2">{data.count}</td>
                              <td className="p-2 text-muted-foreground">{format(new Date(data.first), 'h:mm:ss a')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="text-sm text-muted-foreground">No violations logged.</p>
                    )}

                    {/* Snapshot Gallery */}
                    {snapshots.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-2">Snapshots ({snapshots.length})</h3>
                        <div className="flex flex-wrap gap-2">
                          {snapshots.slice(0, 12).map((snap, i) => (
                            <div key={i} className="relative group">
                              <img
                                src={snap.snapshotBase64}
                                alt={`Violation snapshot at ${snap.timestamp}`}
                                className="w-20 h-16 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
                                title={`${snap.type} — ${format(new Date(snap.timestamp), 'h:mm:ss a')}`}
                              />
                              <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[9px] text-center py-0.5 rounded-b opacity-0 group-hover:opacity-100 transition-opacity">
                                {snap.type}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

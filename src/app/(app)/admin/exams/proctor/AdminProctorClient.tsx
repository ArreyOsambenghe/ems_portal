'use client'

import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import Link from 'next/link'

interface Attempt {
  _id: string
  warningCount: number
  proctorStatus: string
  status: string
  flagged: boolean
  _createdAt: string
  student: { name: string, email: string }
  exam: { title: string, course: { title: string, code: string } }
}

interface Stats {
  allFlaggedCount: number
  terminatedCount: number
  disqualifiedCount: number
}

export function AdminProctorClient({ attempts, stats }: { attempts: Attempt[], stats: Stats }) {
  const [filterCourse, setFilterCourse] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')

  // Unique courses for filter dropdown
  const courses = useMemo(() => {
    const seen = new Set<string>()
    return attempts
      .map(a => a.exam?.course?.code)
      .filter(c => c && !seen.has(c) && seen.add(c))
  }, [attempts])

  const filtered = useMemo(() => {
    return attempts.filter(a => {
      if (filterCourse && a.exam?.course?.code !== filterCourse) return false
      if (filterStatus && a.proctorStatus !== filterStatus) return false
      if (filterDateFrom && new Date(a._createdAt) < new Date(filterDateFrom)) return false
      if (filterDateTo && new Date(a._createdAt) > new Date(filterDateTo + 'T23:59:59')) return false
      return true
    })
  }, [attempts, filterCourse, filterStatus, filterDateFrom, filterDateTo])

  const handleExportCSV = () => {
    const rows = [
      ['Student', 'Email', 'Exam', 'Course', 'Warnings', 'Status', 'Date'],
      ...filtered.map(a => [
        a.student?.name,
        a.student?.email,
        a.exam?.title,
        a.exam?.course?.code,
        a.warningCount,
        a.proctorStatus,
        format(new Date(a._createdAt), 'yyyy-MM-dd HH:mm')
      ])
    ]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `proctor-report-${format(new Date(), 'yyyy-MM-dd')}.csv`
    link.click()
  }

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      clean: 'bg-green-100 text-green-700',
      warned: 'bg-yellow-100 text-yellow-700',
      flagged: 'bg-orange-100 text-orange-700',
      terminated: 'bg-red-100 text-red-700',
    }
    return map[status] || 'bg-gray-100 text-gray-600'
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Proctor Dashboard</h1>
          <p className="text-muted-foreground mt-1">Global overview of all flagged exam attempts.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md text-sm"
        >
          Export CSV
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card border rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-orange-600">{stats.allFlaggedCount}</div>
          <div className="text-muted-foreground text-sm mt-1">Total Flagged</div>
        </div>
        <div className="bg-card border rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-red-600">{stats.terminatedCount}</div>
          <div className="text-muted-foreground text-sm mt-1">Terminated</div>
        </div>
        <div className="bg-card border rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-red-900">{stats.disqualifiedCount}</div>
          <div className="text-muted-foreground text-sm mt-1">Disqualified</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 bg-card p-4 rounded-lg border">
        <select
          value={filterCourse}
          onChange={e => setFilterCourse(e.target.value)}
          className="text-sm border rounded px-3 py-1.5 bg-background"
        >
          <option value="">All Courses</option>
          {courses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="text-sm border rounded px-3 py-1.5 bg-background"
        >
          <option value="">All Statuses</option>
          <option value="warned">Warned</option>
          <option value="flagged">Flagged</option>
          <option value="terminated">Terminated</option>
        </select>

        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">From:</label>
          <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="text-sm border rounded px-2 py-1.5 bg-background" />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">To:</label>
          <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className="text-sm border rounded px-2 py-1.5 bg-background" />
        </div>

        <button
          onClick={() => { setFilterCourse(''); setFilterStatus(''); setFilterDateFrom(''); setFilterDateTo('') }}
          className="text-sm text-blue-600 hover:underline"
        >
          Reset
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground uppercase tracking-wider text-xs">
            <tr>
              <th className="text-left p-3">Student</th>
              <th className="text-left p-3">Exam</th>
              <th className="text-left p-3">Course</th>
              <th className="text-left p-3">Warnings</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Date</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-muted-foreground">No flagged attempts match your filters.</td>
              </tr>
            ) : filtered.map(a => (
              <tr key={a._id} className="border-t hover:bg-muted/30 transition-colors">
                <td className="p-3">
                  <div className="font-medium">{a.student?.name}</div>
                  <div className="text-xs text-muted-foreground">{a.student?.email}</div>
                </td>
                <td className="p-3 font-medium">{a.exam?.title}</td>
                <td className="p-3">
                  <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{a.exam?.course?.code}</span>
                </td>
                <td className="p-3">
                  <span className={`font-bold ${a.warningCount >= 5 ? 'text-red-600' : a.warningCount >= 3 ? 'text-orange-600' : 'text-yellow-600'}`}>
                    {a.warningCount} ⚠️
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadge(a.proctorStatus)}`}>
                    {a.proctorStatus}
                  </span>
                </td>
                <td className="p-3 text-muted-foreground text-xs">
                  {format(new Date(a._createdAt), 'MMM d, yyyy HH:mm')}
                </td>
                <td className="p-3">
                  <Link
                    href={`/teacher/exams/${a.exam?.title}/proctor-review`}
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    Review →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

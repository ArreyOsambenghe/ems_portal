'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import jsPDF from 'jspdf'

export function ReportsClient({ data }: { data: any[] }) {
  // data contains { studentName, averageGrade }
  const atRisk = data.filter(d => d.averageGrade < 50)

  const handleExportCSV = () => {
    const header = "Student Name,Average Grade\n"
    const csv = data.map(d => `${d.studentName},${d.averageGrade}`).join("\n")
    const blob = new Blob([header + csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'at_risk_students.csv'
    a.click()
  }

  const handleExportPDF = () => {
    const doc = new jsPDF()
    doc.text("EMS Admin Report - At Risk Students", 14, 20)
    let yPos = 30
    atRisk.forEach((s, i) => {
      doc.text(`${i + 1}. ${s.studentName} - Average: ${s.averageGrade.toFixed(2)}%`, 14, yPos)
      yPos += 10
    })
    doc.save("ems_admin_report.pdf")
  }

  return (
    <div className="space-y-8">
      <div className="flex gap-4">
        <Button onClick={handleExportCSV} variant="outline">Export CSV</Button>
        <Button onClick={handleExportPDF} variant="outline">Export PDF</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Average Grades Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="studentName" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="averageGrade" fill="#3b82f6" name="Avg Grade %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>At-Risk Students (&lt; 50%)</CardTitle>
          </CardHeader>
          <CardContent>
            {atRisk.length === 0 ? (
              <p className="text-gray-500">No students are currently at risk.</p>
            ) : (
              <ul className="space-y-2">
                {atRisk.map((student, idx) => (
                  <li key={idx} className="flex justify-between p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-md">
                    <span>{student.studentName}</span>
                    <span className="font-bold">{student.averageGrade.toFixed(2)}%</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

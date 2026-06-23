import { client } from '@/sanity/lib/client'
import { ReportsClient } from './ReportsClient'

export default async function AdminReportsPage() {
  // Fetch all submissions to calculate averages
  const submissions = await client.fetch(`
    *[_type == "submission" && status == "graded"] {
      grade,
      student->{name, _id}
    }
  `)

  // Calculate average per student
  const studentStats: Record<string, { total: number; count: number; name: string }> = {}

  submissions.forEach((sub: any) => {
    if (!sub.student) return
    const sId = sub.student._id
    if (!studentStats[sId]) {
      studentStats[sId] = { total: 0, count: 0, name: sub.student.name }
    }
    studentStats[sId].total += sub.grade || 0
    studentStats[sId].count += 1
  })

  const chartData = Object.values(studentStats).map(stat => ({
    studentName: stat.name,
    averageGrade: stat.count > 0 ? stat.total / stat.count : 0
  }))

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Predictive Analytics & Reports</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Review student performance across all courses and identify at-risk individuals.
      </p>

      <ReportsClient data={chartData} />
    </div>
  )
}

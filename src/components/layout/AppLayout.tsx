'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, BookOpen, Calendar, Bell,
  Settings, FileText, Users, LogOut, Moon, Sun, Video, Megaphone,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { ChatWidget } from '../chat/ChatWidget'
import { checkUnseenCalendarEvents } from '@/app/actions/calendar'
import { checkUnseenAnnouncements } from '@/app/actions/announcements'

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [hasNewCalendarEvent, setHasNewCalendarEvent] = useState(false)
  const [hasNewAnnouncement, setHasNewAnnouncement] = useState(false)

  useEffect(() => {
    if (session) {
      checkUnseenCalendarEvents().then(setHasNewCalendarEvent)
      checkUnseenAnnouncements().then(setHasNewAnnouncement)
    }
  }, [session, pathname])

  if (!session) return <>{children}</>

  const role = (session.user as any)?.role || 'student'

  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
          { name: 'Profile', href: '/profile', icon: Users },
          { name: 'Users', href: '/admin/users', icon: Users },
          { name: 'Enrollments', href: '/admin/enrollments', icon: BookOpen },
          { name: 'Teacher Requests', href: '/admin/teacher-requests', icon: Users },
          { name: 'Courses', href: '/admin/courses', icon: BookOpen },
          { name: 'Exams', href: '/admin/exams', icon: FileText },
          { name: 'Documents', href: '/admin/documents', icon: FileText },
          { name: 'Reports', href: '/admin/reports', icon: Settings },
        ]
      case 'teacher':
        return [
          { name: 'Dashboard', href: '/teacher', icon: LayoutDashboard },
          { name: 'Profile', href: '/profile', icon: Users },
          { name: 'My Courses', href: '/teacher/courses', icon: BookOpen },
          { name: 'Exams', href: '/teacher/exams', icon: FileText },
          { name: 'Live Classes', href: '/teacher/sessions', icon: Video },
          { name: 'Calendar', href: '/teacher/calendar', icon: Calendar },
          { name: 'Notifications', href: '/teacher/notifications', icon: Bell },
        ]
      default:
        return [
          { name: 'Dashboard', href: '/student', icon: LayoutDashboard },
          { name: 'Profile', href: '/profile', icon: Users },
          { name: 'My Courses', href: '/student/courses', icon: BookOpen },
          { name: 'Exams', href: '/student/exams', icon: FileText },
          { name: 'Live Classes', href: '/student/sessions', icon: Video },
          { name: 'Calendar', href: '/student/calendar', icon: Calendar },
          { name: 'Notifications', href: '/student/notifications', icon: Bell },
        ]
    }
  }

  const navItems = getNavItems()

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-950">
      <SidebarContent
        role={role}
        navItems={navItems}
        pathname={pathname}
        theme={theme}
        setTheme={setTheme}
        hasNewCalendarEvent={hasNewCalendarEvent}
        hasNewAnnouncement={hasNewAnnouncement}
      />

      <main className="flex-1 overflow-y-auto p-8 relative">
        {children}
      </main>

      <ChatWidget />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sidebar with collapse support
// ---------------------------------------------------------------------------

type NavItem = { name: string; href: string; icon: React.ElementType }

function SidebarContent({
  role,
  navItems,
  pathname,
  theme,
  setTheme,
  hasNewCalendarEvent,
  hasNewAnnouncement,
}: {
  role: string
  navItems: NavItem[]
  pathname: string
  theme: string | undefined
  setTheme: (t: string) => void
  hasNewCalendarEvent: boolean
  hasNewAnnouncement: boolean
}) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div
      className="relative flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shrink-0"
      style={{ width: collapsed ? '4rem' : '16rem', transition: 'width 0.25s ease' }}
    >
      {/* ── Collapse / expand toggle ── */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="absolute -right-3 top-6 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 shadow-sm hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3 w-3"
          style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {/* ── Logo / branding ── */}
      <div className="p-4 overflow-hidden">
        {collapsed ? (
          <div className="flex justify-center">
            <span className="text-xl font-bold text-blue-600 dark:text-blue-400">E</span>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap">EMS Portal</h1>
            <div className="mt-2 text-sm text-gray-500 dark:text-gray-400 capitalize whitespace-nowrap">
              Role: {role}
            </div>
          </>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-2 space-y-1 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          const showDot =
            (item.name === 'Calendar' && hasNewCalendarEvent) ||
            (item.name === 'Announcements' && hasNewAnnouncement)

          return (
            <Link
              key={item.name}
              href={item.href}
              title={collapsed ? item.name : undefined}
              className={[
                'relative flex items-center gap-3 px-3 py-2 rounded-md transition-colors',
                isActive
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800',
                collapsed ? 'justify-center' : 'justify-between',
              ].join(' ')}
            >
              <div className="flex items-center gap-3">
                <Icon size={20} className="shrink-0" />
                {!collapsed && <span className="whitespace-nowrap">{item.name}</span>}
              </div>

              {/* notification dot – inline when expanded, absolute when collapsed */}
              {showDot && !collapsed && (
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shrink-0" />
              )}
              {showDot && collapsed && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* ── Footer actions ── */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-800 space-y-2">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title="Toggle Theme"
          className={[
            'flex items-center gap-2 w-full rounded-md border border-gray-200 dark:border-gray-700',
            'px-3 py-2 text-sm text-gray-600 dark:text-gray-300',
            'hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors',
            collapsed ? 'justify-center' : '',
          ].join(' ')}
        >
          {theme === 'dark'
            ? <Sun size={20} className="shrink-0" />
            : <Moon size={20} className="shrink-0" />}
          {!collapsed && <span className="whitespace-nowrap">Toggle Theme</span>}
        </button>

        <button
          onClick={() => signOut()}
          title="Logout"
          className={[
            'flex items-center gap-2 w-full rounded-md',
            'bg-red-500 hover:bg-red-600 px-3 py-2 text-sm text-white transition-colors',
            collapsed ? 'justify-center' : '',
          ].join(' ')}
        >
          <LogOut size={20} className="shrink-0" />
          {!collapsed && <span className="whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </div>
  )
}

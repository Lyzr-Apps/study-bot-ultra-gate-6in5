'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import {
  FiHome, FiPlus, FiBook, FiTrendingUp, FiCalendar, FiClock,
  FiTarget, FiCheck, FiCheckCircle, FiExternalLink, FiChevronRight,
  FiX, FiTrash2, FiRefreshCw, FiMenu, FiSun, FiMoon, FiSunrise,
  FiAlertCircle, FiBookOpen, FiAward, FiBarChart2, FiActivity,
  FiPlay, FiEdit2
} from 'react-icons/fi'

// ============================================================
// CONSTANTS & AGENT IDS
// ============================================================

const STUDY_PLAN_MANAGER_ID = '69a10650d8049284e8798d99'
const CALENDAR_SYNC_AGENT_ID = '69a10677599c6561fdb6f79c'

// ============================================================
// THEME COLORS (Dark Forest)
// ============================================================

const BG = 'hsl(150, 30%, 4%)'
const FG = 'hsl(120, 15%, 95%)'
const CARD_BG = 'hsl(150, 30%, 6%)'
const CARD_FG = 'hsl(120, 15%, 95%)'
const SECONDARY = 'hsl(150, 25%, 12%)'
const SECONDARY_FG = 'hsl(120, 15%, 95%)'
const ACCENT = 'hsl(142, 60%, 35%)'
const ACCENT_FG = 'hsl(120, 15%, 98%)'
const DESTRUCTIVE = 'hsl(0, 63%, 31%)'
const MUTED = 'hsl(150, 22%, 15%)'
const MUTED_FG = 'hsl(120, 12%, 60%)'
const BORDER_COLOR = 'hsl(150, 22%, 15%)'
const INPUT_BG = 'hsl(150, 22%, 20%)'
const CHART_1 = 'hsl(142, 70%, 40%)'
const CHART_2 = 'hsl(160, 60%, 40%)'
const CHART_3 = 'hsl(100, 55%, 45%)'
const CHART_4 = 'hsl(180, 55%, 45%)'
const CHART_5 = 'hsl(80, 60%, 50%)'
const SIDEBAR_BG = 'hsl(150, 30%, 5%)'
const SIDEBAR_BORDER = 'hsl(150, 22%, 12%)'
const SIDEBAR_ACCENT_BG = 'hsl(150, 22%, 12%)'

const GLASS: React.CSSProperties = {
  background: 'rgba(15, 25, 18, 0.85)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '0.625rem',
}

// ============================================================
// TYPES
// ============================================================

interface TimeBlock {
  startTime: string
  endTime: string
  subject: string
  type: string
  priority: string
}

interface DaySchedule {
  day: string
  timeBlocks: TimeBlock[]
}

interface Milestone {
  id: string
  title: string
  description: string
  targetDate: string
  course: string
  status: string
  priority: string
}

interface Resource {
  title: string
  type: string
  url: string
  description: string
  course: string
  difficulty: string
  estimatedTime: string
}

interface SubjectDistribution {
  subject: string
  hours: number
  percentage: number
}

interface StudyMetrics {
  totalStudyHours: number
  subjectDistribution: SubjectDistribution[]
  examPrepHours: number
  startupHours: number
}

interface StudyPlanData {
  planSummary: string
  weeklySchedule: DaySchedule[]
  milestones: Milestone[]
  resources: Resource[]
  studyMetrics: StudyMetrics
  recommendations: string[]
}

interface CalendarSyncData {
  totalEventsCreated: number
  eventsSummary: {
    studyBlocks: number
    examReminders: number
    milestoneCheckpoints: number
    startupDeadlines: number
  }
  calendarName: string
  syncStatus: string
  message: string
}

interface CourseInput {
  name: string
  examDate: string
  priority: string
}

interface DeadlineInput {
  name: string
  date: string
  type: string
}

interface StoredPlan {
  id: string
  createdAt: string
  data: StudyPlanData
  completedMilestones: string[]
  formData?: {
    courses: CourseInput[]
    deadlines: DeadlineInput[]
    weeklyHours: number
    preferredTimes: string[]
    breakFrequency: string
  }
}

type ViewType = 'dashboard' | 'create' | 'review' | 'progress'

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_PLAN: StudyPlanData = {
  planSummary: "This comprehensive study plan balances your **Computer Science** and **Business Analytics** coursework with your startup commitments. The schedule prioritizes exam preparation during peak cognitive hours while maintaining consistent progress on your pitch deck and product launch milestones.",
  weeklySchedule: [
    { day: "Monday", timeBlocks: [
      { startTime: "08:00", endTime: "09:30", subject: "Computer Science - Algorithms", type: "study", priority: "high" },
      { startTime: "09:30", endTime: "09:45", subject: "Short Break", type: "break", priority: "low" },
      { startTime: "09:45", endTime: "11:15", subject: "Business Analytics - Data Models", type: "study", priority: "medium" },
      { startTime: "14:00", endTime: "16:00", subject: "Startup - Pitch Deck", type: "startup", priority: "high" },
    ]},
    { day: "Tuesday", timeBlocks: [
      { startTime: "08:00", endTime: "10:00", subject: "Computer Science - Data Structures", type: "study", priority: "high" },
      { startTime: "10:00", endTime: "10:15", subject: "Short Break", type: "break", priority: "low" },
      { startTime: "10:15", endTime: "12:00", subject: "Business Analytics - Statistics", type: "study", priority: "medium" },
      { startTime: "15:00", endTime: "17:00", subject: "Startup - Product Development", type: "startup", priority: "medium" },
    ]},
    { day: "Wednesday", timeBlocks: [
      { startTime: "09:00", endTime: "11:00", subject: "Computer Science - Practice Problems", type: "study", priority: "high" },
      { startTime: "11:00", endTime: "11:15", subject: "Short Break", type: "break", priority: "low" },
      { startTime: "11:15", endTime: "12:30", subject: "Business Analytics - Case Studies", type: "study", priority: "medium" },
    ]},
    { day: "Thursday", timeBlocks: [
      { startTime: "08:00", endTime: "10:00", subject: "Computer Science - Algorithms Review", type: "study", priority: "high" },
      { startTime: "10:15", endTime: "12:00", subject: "Business Analytics - Exam Prep", type: "study", priority: "high" },
      { startTime: "14:00", endTime: "16:00", subject: "Startup - Investor Meeting Prep", type: "startup", priority: "high" },
    ]},
    { day: "Friday", timeBlocks: [
      { startTime: "09:00", endTime: "11:00", subject: "Computer Science - Mock Exam", type: "study", priority: "high" },
      { startTime: "11:15", endTime: "12:30", subject: "Business Analytics - Review Session", type: "study", priority: "medium" },
      { startTime: "14:00", endTime: "15:30", subject: "Startup - Team Sync", type: "startup", priority: "medium" },
    ]},
  ],
  milestones: [
    { id: "ms-1", title: "Algorithms Mid-term Exam", description: "Cover sorting, searching, graph algorithms, and dynamic programming", targetDate: "2025-03-15", course: "Computer Science", status: "pending", priority: "high" },
    { id: "ms-2", title: "Business Analytics Project Due", description: "Submit final data analysis report with visualizations", targetDate: "2025-03-10", course: "Business Analytics", status: "pending", priority: "high" },
    { id: "ms-3", title: "Pitch Deck Finalization", description: "Complete investor-ready pitch deck with financial projections", targetDate: "2025-03-08", course: "Startup", status: "pending", priority: "high" },
    { id: "ms-4", title: "Data Structures Quiz", description: "Quiz covering trees, heaps, and hash tables", targetDate: "2025-03-20", course: "Computer Science", status: "pending", priority: "medium" },
    { id: "ms-5", title: "Product Beta Launch", description: "Deploy beta version and begin user testing", targetDate: "2025-04-01", course: "Startup", status: "pending", priority: "high" },
  ],
  resources: [
    { title: "Introduction to Algorithms (CLRS)", type: "book", url: "https://mitpress.mit.edu/algorithms", description: "The definitive textbook for algorithm design and analysis. Chapters 15-25 cover dynamic programming and graph algorithms.", course: "Computer Science", difficulty: "advanced", estimatedTime: "20 hours" },
    { title: "Sorting Algorithms Visualized", type: "video", url: "https://youtube.com/example", description: "Interactive visualization of all major sorting algorithms with complexity analysis", course: "Computer Science", difficulty: "intermediate", estimatedTime: "2 hours" },
    { title: "Data Analytics with Python", type: "course", url: "https://coursera.org/example", description: "Comprehensive course covering pandas, matplotlib, and statistical modeling", course: "Business Analytics", difficulty: "intermediate", estimatedTime: "15 hours" },
    { title: "How to Build a Pitch Deck", type: "article", url: "https://sequoiacap.com/example", description: "Sequoia Capital's guide to creating compelling investor presentations", course: "Startup", difficulty: "beginner", estimatedTime: "1 hour" },
    { title: "LeetCode Practice", type: "tool", url: "https://leetcode.com", description: "Platform for practicing algorithm and data structure problems with solutions", course: "Computer Science", difficulty: "varied", estimatedTime: "Ongoing" },
    { title: "Tableau for Business Intelligence", type: "tutorial", url: "https://tableau.com/learn", description: "Learn data visualization and dashboard creation for business analytics", course: "Business Analytics", difficulty: "beginner", estimatedTime: "8 hours" },
  ],
  studyMetrics: {
    totalStudyHours: 28,
    subjectDistribution: [
      { subject: "Computer Science", hours: 14, percentage: 50 },
      { subject: "Business Analytics", hours: 8, percentage: 29 },
      { subject: "Startup", hours: 6, percentage: 21 },
    ],
    examPrepHours: 18,
    startupHours: 6,
  },
  recommendations: [
    "Focus on algorithm practice problems during morning study blocks when cognitive performance is highest",
    "Use the Pomodoro technique (45-min blocks with 15-min breaks) to maintain focus during long study sessions",
    "Review Business Analytics case studies on Wednesdays to reinforce Tuesday's theory sessions",
    "Schedule pitch deck review with your co-founder before the Friday team sync",
    "Start exam preparation at least 2 weeks before each exam date for optimal retention",
  ],
}

// ============================================================
// UTILITIES
// ============================================================

function getTypeColor(type: string): string {
  switch (type?.toLowerCase()) {
    case 'study': return CHART_1
    case 'startup': return CHART_2
    case 'break': return MUTED_FG
    default: return CHART_3
  }
}

function getPriorityBadge(p: string) {
  switch (p?.toLowerCase()) {
    case 'high': return { bg: 'rgba(200,60,60,0.2)', text: 'hsl(0,70%,65%)', label: 'High' }
    case 'medium': return { bg: 'rgba(200,160,40,0.2)', text: 'hsl(45,80%,60%)', label: 'Medium' }
    case 'low': return { bg: 'rgba(100,180,100,0.2)', text: CHART_1, label: 'Low' }
    default: return { bg: 'rgba(100,100,100,0.2)', text: MUTED_FG, label: p || 'N/A' }
  }
}

function getStatusBadge(s: string) {
  switch (s?.toLowerCase()) {
    case 'completed': return { bg: 'rgba(50,180,80,0.2)', text: CHART_1, label: 'Completed' }
    case 'overdue': return { bg: 'rgba(200,60,60,0.2)', text: 'hsl(0,70%,65%)', label: 'Overdue' }
    case 'pending': return { bg: 'rgba(200,160,40,0.2)', text: 'hsl(45,80%,60%)', label: 'Pending' }
    default: return { bg: 'rgba(100,100,100,0.2)', text: MUTED_FG, label: s || 'Unknown' }
  }
}

function getResourceTypeColor(t: string): string {
  switch (t?.toLowerCase()) {
    case 'video': return 'hsl(0,70%,65%)'
    case 'article': return CHART_2
    case 'course': return 'hsl(200,70%,60%)'
    case 'tutorial': return 'hsl(280,60%,65%)'
    case 'book': return 'hsl(45,80%,60%)'
    case 'tool': return CHART_1
    default: return MUTED_FG
  }
}

function getDifficultyColor(d: string): string {
  switch (d?.toLowerCase()) {
    case 'beginner': return CHART_1
    case 'intermediate': return 'hsl(45,80%,60%)'
    case 'advanced': return 'hsl(0,70%,65%)'
    default: return MUTED_FG
  }
}

function loadPlans(): StoredPlan[] {
  try {
    const raw = localStorage.getItem('studyplan_pro_plans')
    if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) return p }
  } catch {}
  return []
}

function savePlans(plans: StoredPlan[]) {
  try { localStorage.setItem('studyplan_pro_plans', JSON.stringify(plans)) } catch {}
}

function loadCompletedMilestones(): Set<string> {
  try {
    const raw = localStorage.getItem('studyplan_completed_milestones')
    if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) return new Set(p) }
  } catch {}
  return new Set()
}

function saveCompletedMilestones(s: Set<string>) {
  try { localStorage.setItem('studyplan_completed_milestones', JSON.stringify([...s])) } catch {}
}

// ============================================================
// PARSE RESPONSES
// ============================================================

function parseStudyPlanResponse(result: any): StudyPlanData | null {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') data = parseLLMJson(data)
    if (data && typeof data === 'object' && !data.planSummary && data.result) {
      data = typeof data.result === 'string' ? parseLLMJson(data.result) : data.result
    }
    if (!data?.planSummary && result?.raw_response) data = parseLLMJson(result.raw_response)
    if (!data?.planSummary && result?.response?.message) {
      const p2 = parseLLMJson(result.response.message)
      if (p2?.planSummary) data = p2
    }
    if (data?.planSummary) return data as StudyPlanData
  } catch {}
  return null
}

function parseCalendarSyncResponse(result: any): CalendarSyncData | null {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') data = parseLLMJson(data)
    if (data && typeof data === 'object' && data.totalEventsCreated === undefined && data.result) {
      data = typeof data.result === 'string' ? parseLLMJson(data.result) : data.result
    }
    if (data?.totalEventsCreated === undefined && result?.raw_response) data = parseLLMJson(result.raw_response)
    if (data?.totalEventsCreated !== undefined) return data as CalendarSyncData
  } catch {}
  return null
}

// ============================================================
// MARKDOWN RENDERER
// ============================================================

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} style={{ fontWeight: 600 }}>{part}</strong> : <span key={i}>{part}</span>
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: '0.75rem', color: FG }}>{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} style={{ fontWeight: 600, fontSize: '1rem', marginTop: '0.75rem', color: FG }}>{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} style={{ fontWeight: 700, fontSize: '1.125rem', marginTop: '1rem', color: FG }}>{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} style={{ marginLeft: '1rem', listStyleType: 'disc', fontSize: '0.875rem', lineHeight: 1.6, color: CARD_FG }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} style={{ marginLeft: '1rem', listStyleType: 'decimal', fontSize: '0.875rem', lineHeight: 1.6, color: CARD_FG }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} style={{ height: '0.25rem' }} />
        return <p key={i} style={{ fontSize: '0.875rem', lineHeight: 1.6, color: CARD_FG }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: BG, color: FG }}>
          <div style={{ textAlign: 'center', padding: '2rem', maxWidth: '28rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Something went wrong</h2>
            <p style={{ color: MUTED_FG, marginBottom: '1rem', fontSize: '0.875rem' }}>{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} style={{ padding: '0.5rem 1rem', background: ACCENT, color: ACCENT_FG, borderRadius: '0.625rem', border: 'none', fontSize: '0.875rem', cursor: 'pointer' }}>Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SMALL REUSABLE PIECES
// ============================================================

function StatCard({ icon, label, value, subtitle, color }: { icon: React.ReactNode; label: string; value: string | number; subtitle?: string; color: string }) {
  return (
    <div style={{ ...GLASS, padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.8rem', color: MUTED_FG, fontWeight: 500 }}>{label}</span>
        <div style={{ width: '2rem', height: '2rem', borderRadius: '0.5rem', background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>{icon}</div>
      </div>
      <div>
        <div style={{ fontSize: '1.75rem', fontWeight: 700, color: FG, lineHeight: 1.2 }}>{value}</div>
        {subtitle && <div style={{ fontSize: '0.75rem', color: MUTED_FG, marginTop: '0.25rem' }}>{subtitle}</div>}
      </div>
    </div>
  )
}

function ProgressBarEl({ percentage, color, height }: { percentage: number; color: string; height?: string }) {
  return (
    <div style={{ width: '100%', height: height || '0.5rem', borderRadius: '0.25rem', background: MUTED, overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, Math.max(0, percentage))}%`, height: '100%', borderRadius: '0.25rem', background: color, transition: 'width 0.5s ease' }} />
    </div>
  )
}

function SkeletonLoader({ message }: { message: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', gap: '1.5rem' }}>
      <div className="studyplan-spin" style={{ width: '2.5rem', height: '2.5rem', border: `3px solid ${MUTED}`, borderTopColor: ACCENT, borderRadius: '50%' }} />
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '0.9rem', color: FG, fontWeight: 500, marginBottom: '0.25rem' }}>{message}</p>
        <p style={{ fontSize: '0.8rem', color: MUTED_FG }}>This may take a moment...</p>
      </div>
      <div style={{ width: '100%', maxWidth: '24rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {[1, 2, 3].map(n => (
          <div key={n} style={{ ...GLASS, padding: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="studyplan-pulse" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '0.5rem', background: MUTED }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="studyplan-pulse" style={{ width: '75%', height: '0.75rem', borderRadius: '0.25rem', background: MUTED }} />
              <div className="studyplan-pulse" style={{ width: '50%', height: '0.625rem', borderRadius: '0.25rem', background: MUTED }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================================
// SIDEBAR
// ============================================================

function SidebarNav({ currentView, onNav, mobileOpen, closeMobile }: { currentView: ViewType; onNav: (v: ViewType) => void; mobileOpen: boolean; closeMobile: () => void }) {
  const items: { view: ViewType; icon: React.ReactNode; label: string }[] = [
    { view: 'dashboard', icon: <FiHome size={18} />, label: 'Dashboard' },
    { view: 'create', icon: <FiPlus size={18} />, label: 'Create Plan' },
    { view: 'review', icon: <FiBook size={18} />, label: 'My Plans' },
    { view: 'progress', icon: <FiTrendingUp size={18} />, label: 'Progress' },
  ]

  return (
    <>
      {mobileOpen && <div onClick={closeMobile} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40 }} />}
      <aside className={mobileOpen ? 'studyplan-sidebar studyplan-sidebar-open' : 'studyplan-sidebar'} style={{ width: '240px', minWidth: '240px', height: '100vh', background: SIDEBAR_BG, borderRight: `1px solid ${SIDEBAR_BORDER}`, display: 'flex', flexDirection: 'column', padding: '1.5rem 0.75rem', position: 'fixed', left: 0, top: 0, zIndex: 50, transition: 'transform 0.3s ease' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.75rem', marginBottom: '2rem' }}>
          <div style={{ width: '2rem', height: '2rem', borderRadius: '0.5rem', background: ACCENT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FiBookOpen size={16} color={ACCENT_FG} />
          </div>
          <span style={{ fontSize: '1.125rem', fontWeight: 600, color: FG }}>StudyPlan Pro</span>
          <button onClick={closeMobile} className="studyplan-mobile-close" style={{ marginLeft: 'auto', background: 'none', border: 'none', color: MUTED_FG, cursor: 'pointer', display: 'none' }}><FiX size={18} /></button>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
          {items.map(item => {
            const active = currentView === item.view
            return (
              <button key={item.view} onClick={() => { onNav(item.view); closeMobile() }} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.75rem', borderRadius: '0.5rem', border: 'none', background: active ? SIDEBAR_ACCENT_BG : 'transparent', color: active ? ACCENT : MUTED_FG, cursor: 'pointer', fontSize: '0.875rem', fontWeight: active ? 500 : 400, transition: 'all 0.2s', textAlign: 'left', width: '100%', borderLeft: active ? `2px solid ${ACCENT}` : '2px solid transparent' }}>
                {item.icon} {item.label}
              </button>
            )
          })}
        </nav>
        <div style={{ ...GLASS, padding: '0.75rem', marginTop: 'auto' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 500, color: MUTED_FG, marginBottom: '0.375rem' }}>Agents</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: CHART_1 }} /><span style={{ fontSize: '0.7rem', color: CARD_FG }}>Study Plan Manager</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: CHART_2 }} /><span style={{ fontSize: '0.7rem', color: CARD_FG }}>Calendar Sync Agent</span></div>
          </div>
        </div>
      </aside>
    </>
  )
}

// ============================================================
// DASHBOARD VIEW
// ============================================================

function DashboardView({ plans, sampleMode, onNav, completed }: { plans: StoredPlan[]; sampleMode: boolean; onNav: (v: ViewType) => void; completed: Set<string> }) {
  const displayPlans = sampleMode && plans.length === 0 ? [{ id: 'sample', createdAt: new Date().toISOString(), data: SAMPLE_PLAN, completedMilestones: ['ms-2'] } as StoredPlan] : plans
  if (displayPlans.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1.5rem', textAlign: 'center', padding: '2rem' }}>
        <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', background: `${ACCENT}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FiBookOpen size={28} color={ACCENT} /></div>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: FG, marginBottom: '0.5rem' }}>No plans yet</h2>
          <p style={{ fontSize: '0.875rem', color: MUTED_FG, maxWidth: '22rem' }}>Create your first study plan to get started. Our AI agents will build a personalized schedule, find resources, and set milestones for you.</p>
        </div>
        <button onClick={() => onNav('create')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: ACCENT, color: ACCENT_FG, border: 'none', borderRadius: '0.625rem', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer' }}><FiPlus size={16} /> Create Your First Plan</button>
      </div>
    )
  }

  const allMilestones = displayPlans.flatMap(p => Array.isArray(p?.data?.milestones) ? p.data.milestones : [])
  const allCompleted = new Set<string>([...completed])
  displayPlans.forEach(p => { if (Array.isArray(p?.completedMilestones)) p.completedMilestones.forEach(id => allCompleted.add(id)) })
  const completedCount = allMilestones.filter(m => allCompleted.has(m?.id)).length
  const total = allMilestones.length
  const rate = total > 0 ? Math.round((completedCount / total) * 100) : 0
  const totalHours = displayPlans.reduce((s, p) => s + (p?.data?.studyMetrics?.totalStudyHours || 0), 0)
  const upcoming = allMilestones.filter(m => !allCompleted.has(m?.id)).slice(0, 5)
  const dist = Array.isArray(displayPlans[0]?.data?.studyMetrics?.subjectDistribution) ? displayPlans[0].data.studyMetrics.subjectDistribution : []
  const colors = [CHART_1, CHART_2, CHART_3, CHART_4, CHART_5]
  const recs = Array.isArray(displayPlans[0]?.data?.recommendations) ? displayPlans[0].data.recommendations : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div><h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: FG }}>Dashboard</h1><p style={{ fontSize: '0.8rem', color: MUTED_FG, marginTop: '0.25rem' }}>Your study plan overview and progress at a glance</p></div>
        <button onClick={() => onNav('create')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: ACCENT, color: ACCENT_FG, border: 'none', borderRadius: '0.625rem', fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer' }}><FiPlus size={14} /> New Plan</button>
      </div>
      <div className="studyplan-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <StatCard icon={<FiBook size={16} />} label="Active Plans" value={displayPlans.length} subtitle="study plans" color={CHART_1} />
        <StatCard icon={<FiTarget size={16} />} label="Milestones" value={`${completedCount}/${total}`} subtitle="completed" color={CHART_2} />
        <StatCard icon={<FiClock size={16} />} label="Study Hours" value={totalHours} subtitle="per week" color={CHART_3} />
        <StatCard icon={<FiAward size={16} />} label="Completion" value={`${rate}%`} subtitle="milestone rate" color={CHART_4} />
      </div>
      <div className="studyplan-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div style={{ ...GLASS, padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><FiTarget size={16} color={ACCENT} /><span style={{ fontSize: '0.9rem', fontWeight: 600, color: FG }}>Upcoming Milestones</span></div>
          {upcoming.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '2rem 0' }}>All milestones completed!</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', maxHeight: '300px' }}>
              {upcoming.map((m, i) => {
                const pb = getPriorityBadge(m?.priority || 'medium')
                const sb = getStatusBadge(m?.status || 'pending')
                return (
                  <div key={m?.id || i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem', borderRadius: '0.5rem', background: SECONDARY }}>
                    <div style={{ width: 4, height: '2.5rem', borderRadius: 2, background: pb.text, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.8rem', fontWeight: 500, color: FG, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m?.title || 'Untitled'}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                        <span style={{ fontSize: '0.7rem', color: MUTED_FG, display: 'flex', alignItems: 'center', gap: '0.2rem' }}><FiCalendar size={10} />{m?.targetDate || 'No date'}</span>
                        <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.375rem', borderRadius: '0.25rem', background: sb.bg, color: sb.text }}>{sb.label}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        <div style={{ ...GLASS, padding: '1.25rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><FiBarChart2 size={16} color={ACCENT} /><span style={{ fontSize: '0.9rem', fontWeight: 600, color: FG }}>Study Distribution</span></div>
          {dist.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '2rem 0' }}>No data yet</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {dist.map((s, i) => (
                <div key={s?.subject || i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}><span style={{ fontSize: '0.8rem', color: CARD_FG }}>{s?.subject || 'Unknown'}</span><span style={{ fontSize: '0.75rem', color: MUTED_FG }}>{s?.hours || 0}h ({s?.percentage || 0}%)</span></div>
                  <ProgressBarEl percentage={s?.percentage || 0} color={colors[i % 5]} height="0.375rem" />
                </div>
              ))}
              <div style={{ borderTop: `1px solid ${BORDER_COLOR}`, paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Exam Prep: {displayPlans[0]?.data?.studyMetrics?.examPrepHours ?? 0}h</span>
                <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Startup: {displayPlans[0]?.data?.studyMetrics?.startupHours ?? 0}h</span>
              </div>
            </div>
          )}
        </div>
      </div>
      {recs.length > 0 && (
        <div style={{ ...GLASS, padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}><FiActivity size={16} color={ACCENT} /><span style={{ fontSize: '0.9rem', fontWeight: 600, color: FG }}>Recommendations</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {recs.slice(0, 3).map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.5rem', borderRadius: '0.375rem', background: SECONDARY }}>
                <FiChevronRight size={14} color={ACCENT} style={{ marginTop: '0.125rem', flexShrink: 0 }} />
                <span style={{ fontSize: '0.8rem', color: CARD_FG, lineHeight: 1.5 }}>{r}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ============================================================
// CREATE PLAN VIEW
// ============================================================

function CreatePlanView({ onCreated, existingForm, sampleMode }: { onCreated: (d: StudyPlanData, f: any) => void; existingForm?: StoredPlan['formData']; sampleMode: boolean }) {
  const sampleCourses: CourseInput[] = [{ name: 'Computer Science - Algorithms', examDate: '2025-03-15', priority: 'high' }, { name: 'Business Analytics', examDate: '2025-03-20', priority: 'medium' }]
  const sampleDL: DeadlineInput[] = [{ name: 'Pitch Deck Finalization', date: '2025-03-08', type: 'Pitch' }, { name: 'Product Beta Launch', date: '2025-04-01', type: 'Launch' }]

  const [courses, setCourses] = useState<CourseInput[]>(existingForm?.courses || (sampleMode ? sampleCourses : [{ name: '', examDate: '', priority: 'medium' }]))
  const [deadlines, setDeadlines] = useState<DeadlineInput[]>(existingForm?.deadlines || (sampleMode ? sampleDL : []))
  const [weeklyHours, setWeeklyHours] = useState(existingForm?.weeklyHours || (sampleMode ? 28 : 25))
  const [preferredTimes, setPreferredTimes] = useState<string[]>(existingForm?.preferredTimes || (sampleMode ? ['Morning', 'Afternoon'] : []))
  const [breakFreq, setBreakFreq] = useState(existingForm?.breakFrequency || '45min')
  const [loading, setLoading] = useState(false)
  const [loadMsg, setLoadMsg] = useState('')
  const [error, setError] = useState('')

  const prevSample = useRef(sampleMode)
  useEffect(() => {
    if (sampleMode && !prevSample.current) {
      setCourses(sampleCourses)
      setDeadlines(sampleDL)
      setWeeklyHours(28)
      setPreferredTimes(['Morning', 'Afternoon'])
    }
    if (!sampleMode && prevSample.current && !existingForm) {
      setCourses([{ name: '', examDate: '', priority: 'medium' }])
      setDeadlines([])
      setWeeklyHours(25)
      setPreferredTimes([])
    }
    prevSample.current = sampleMode
  }, [sampleMode])

  const addCourse = () => setCourses(prev => [...prev, { name: '', examDate: '', priority: 'medium' }])
  const rmCourse = (i: number) => setCourses(prev => prev.filter((_, idx) => idx !== i))
  const updCourse = (i: number, k: keyof CourseInput, v: string) => setCourses(prev => prev.map((c, idx) => idx === i ? { ...c, [k]: v } : c))

  const addDL = () => setDeadlines(prev => [...prev, { name: '', date: '', type: 'Other' }])
  const rmDL = (i: number) => setDeadlines(prev => prev.filter((_, idx) => idx !== i))
  const updDL = (i: number, k: keyof DeadlineInput, v: string) => setDeadlines(prev => prev.map((d, idx) => idx === i ? { ...d, [k]: v } : d))

  const toggleTime = (t: string) => setPreferredTimes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])

  const handleGenerate = async () => {
    const valid = courses.filter(c => c.name.trim())
    if (valid.length === 0) { setError('Please add at least one course.'); return }
    setError('')
    setLoading(true)
    const msgs = ['Analyzing your schedule requirements...', 'Researching relevant resources...', 'Building your optimized study plan...', 'Finalizing milestones and recommendations...']
    let mi = 0; setLoadMsg(msgs[0])
    const iv = setInterval(() => { mi = Math.min(mi + 1, msgs.length - 1); setLoadMsg(msgs[mi]) }, 4000)
    try {
      const message = `Create a comprehensive study plan with the following details:\n\nCourses:\n${valid.map(c => `- ${c.name} (Exam: ${c.examDate || 'TBD'}, Priority: ${c.priority})`).join('\n')}\n\n${deadlines.filter(d => d.name.trim()).length > 0 ? `Startup/Other Deadlines:\n${deadlines.filter(d => d.name.trim()).map(d => `- ${d.name} (Date: ${d.date || 'TBD'}, Type: ${d.type})`).join('\n')}` : ''}\n\nPreferences:\n- Weekly available hours: ${weeklyHours}\n- Preferred study times: ${preferredTimes.length > 0 ? preferredTimes.join(', ') : 'Flexible'}\n- Break frequency: Every ${breakFreq}\n\nPlease generate a detailed study plan with a weekly schedule, milestones, curated resources, study metrics, and actionable recommendations. Return as JSON with fields: planSummary, weeklySchedule, milestones, resources, studyMetrics, recommendations.`
      const result = await callAIAgent(message, STUDY_PLAN_MANAGER_ID)
      clearInterval(iv)
      if (result.success) {
        const parsed = parseStudyPlanResponse(result)
        if (parsed) { onCreated(parsed, { courses, deadlines, weeklyHours, preferredTimes, breakFrequency: breakFreq }) }
        else { setError('Could not parse the study plan response. Please try again.') }
      } else { setError(result.error || 'Failed to generate study plan. Please try again.') }
    } catch (e: any) { clearInterval(iv); setError(e?.message || 'An unexpected error occurred.') }
    setLoading(false)
  }

  if (loading) return <SkeletonLoader message={loadMsg} />

  const inp: React.CSSProperties = { width: '100%', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', border: `1px solid ${BORDER_COLOR}`, background: INPUT_BG, color: FG, fontSize: '0.85rem', outline: 'none', lineHeight: 1.6 }
  const sel: React.CSSProperties = { ...inp, appearance: 'none' as const, backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2388a088' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', paddingRight: '2rem' }
  const lbl: React.CSSProperties = { fontSize: '0.8rem', fontWeight: 500, color: MUTED_FG, marginBottom: '0.375rem', display: 'block' }

  return (
    <div style={{ maxWidth: '42rem', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}><h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: FG }}>Create Study Plan</h1><p style={{ fontSize: '0.8rem', color: MUTED_FG, marginTop: '0.25rem' }}>Fill in your courses, deadlines, and preferences. Our AI agents will build your personalized plan.</p></div>
      {error && (<div style={{ ...GLASS, padding: '0.75rem 1rem', marginBottom: '1rem', border: `1px solid ${DESTRUCTIVE}`, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FiAlertCircle size={16} color={DESTRUCTIVE} /><span style={{ fontSize: '0.8rem', color: 'hsl(0,70%,65%)' }}>{error}</span></div>)}

      {/* Courses */}
      <div style={{ ...GLASS, padding: '1.25rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FiBookOpen size={16} color={ACCENT} /><span style={{ fontSize: '0.95rem', fontWeight: 600, color: FG }}>Academic Info</span></div>
          <button onClick={addCourse} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.375rem 0.75rem', background: SECONDARY, color: ACCENT, border: `1px solid ${BORDER_COLOR}`, borderRadius: '0.5rem', fontSize: '0.75rem', cursor: 'pointer' }}><FiPlus size={12} /> Add Course</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {courses.map((c, i) => (
            <div key={i} className="studyplan-form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 140px 110px auto', gap: '0.5rem', alignItems: 'end' }}>
              <div><label style={lbl}>Course Name *</label><input style={inp} placeholder="e.g. Computer Science" value={c.name} onChange={e => updCourse(i, 'name', e.target.value)} /></div>
              <div><label style={lbl}>Exam Date</label><input style={{ ...inp, colorScheme: 'dark' }} type="date" value={c.examDate} onChange={e => updCourse(i, 'examDate', e.target.value)} /></div>
              <div><label style={lbl}>Priority</label><select style={sel} value={c.priority} onChange={e => updCourse(i, 'priority', e.target.value)}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
              <button onClick={() => rmCourse(i)} disabled={courses.length <= 1} style={{ padding: '0.5rem', background: 'transparent', border: 'none', color: courses.length <= 1 ? MUTED : DESTRUCTIVE, cursor: courses.length <= 1 ? 'not-allowed' : 'pointer', marginBottom: '0.125rem' }}><FiTrash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Deadlines */}
      <div style={{ ...GLASS, padding: '1.25rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FiTarget size={16} color={ACCENT} /><span style={{ fontSize: '0.95rem', fontWeight: 600, color: FG }}>Startup Commitments</span></div>
          <button onClick={addDL} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.375rem 0.75rem', background: SECONDARY, color: ACCENT, border: `1px solid ${BORDER_COLOR}`, borderRadius: '0.5rem', fontSize: '0.75rem', cursor: 'pointer' }}><FiPlus size={12} /> Add Deadline</button>
        </div>
        {deadlines.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '1rem 0' }}>No startup deadlines added. Click "Add Deadline" to include startup commitments.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {deadlines.map((d, i) => (
              <div key={i} className="studyplan-form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 140px 130px auto', gap: '0.5rem', alignItems: 'end' }}>
                <div><label style={lbl}>Deadline Name</label><input style={inp} placeholder="e.g. Pitch Deck" value={d.name} onChange={e => updDL(i, 'name', e.target.value)} /></div>
                <div><label style={lbl}>Date</label><input style={{ ...inp, colorScheme: 'dark' }} type="date" value={d.date} onChange={e => updDL(i, 'date', e.target.value)} /></div>
                <div><label style={lbl}>Type</label><select style={sel} value={d.type} onChange={e => updDL(i, 'type', e.target.value)}><option value="Pitch">Pitch</option><option value="Meeting">Meeting</option><option value="Launch">Launch</option><option value="Other">Other</option></select></div>
                <button onClick={() => rmDL(i)} style={{ padding: '0.5rem', background: 'transparent', border: 'none', color: DESTRUCTIVE, cursor: 'pointer', marginBottom: '0.125rem' }}><FiTrash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preferences */}
      <div style={{ ...GLASS, padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><FiClock size={16} color={ACCENT} /><span style={{ fontSize: '0.95rem', fontWeight: 600, color: FG }}>Preferences</span></div>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={lbl}>Weekly Available Hours: {weeklyHours}h</label>
          <input type="range" min={5} max={60} value={weeklyHours} onChange={e => setWeeklyHours(Number(e.target.value))} style={{ width: '100%', accentColor: ACCENT }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: MUTED_FG }}><span>5h</span><span>60h</span></div>
        </div>
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={lbl}>Preferred Study Times</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {([{ l: 'Morning', ic: <FiSunrise size={14} /> }, { l: 'Afternoon', ic: <FiSun size={14} /> }, { l: 'Evening', ic: <FiMoon size={14} /> }]).map(t => {
              const a = preferredTimes.includes(t.l)
              return <button key={t.l} onClick={() => toggleTime(t.l)} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 0.875rem', borderRadius: '0.5rem', fontSize: '0.8rem', border: `1px solid ${a ? ACCENT : BORDER_COLOR}`, background: a ? `${ACCENT}22` : 'transparent', color: a ? ACCENT : MUTED_FG, cursor: 'pointer', transition: 'all 0.2s' }}>{t.ic} {t.l}</button>
            })}
          </div>
        </div>
        <div>
          <label style={lbl}>Break Frequency</label>
          <select style={{ ...sel, maxWidth: '14rem' }} value={breakFreq} onChange={e => setBreakFreq(e.target.value)}>
            <option value="30min">Every 30 minutes</option><option value="45min">Every 45 minutes</option><option value="60min">Every 60 minutes</option><option value="90min">Every 90 minutes</option>
          </select>
        </div>
      </div>

      <button onClick={handleGenerate} style={{ width: '100%', padding: '0.875rem', background: ACCENT, color: ACCENT_FG, border: 'none', borderRadius: '0.625rem', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'all 0.2s' }}><FiPlay size={16} /> Generate Study Plan</button>
    </div>
  )
}

// ============================================================
// PLAN REVIEW VIEW
// ============================================================

function PlanReviewView({ plan, onSync, onRegen, onEdit, syncRes, syncLoading, sampleMode }: { plan: StudyPlanData | null; onSync: () => void; onRegen: () => void; onEdit: () => void; syncRes: CalendarSyncData | null; syncLoading: boolean; sampleMode: boolean }) {
  const [tab, setTab] = useState<'schedule' | 'milestones' | 'resources'>('schedule')
  const dp = plan || (sampleMode ? SAMPLE_PLAN : null)

  if (!dp) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1.5rem', textAlign: 'center' }}>
        <FiBook size={40} color={MUTED_FG} />
        <div><h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: FG, marginBottom: '0.5rem' }}>No Plan to Review</h2><p style={{ fontSize: '0.85rem', color: MUTED_FG }}>Create a study plan first, then come back to review it.</p></div>
      </div>
    )
  }

  const schedule = Array.isArray(dp?.weeklySchedule) ? dp.weeklySchedule : []
  const milestones = Array.isArray(dp?.milestones) ? dp.milestones : []
  const resources = Array.isArray(dp?.resources) ? dp.resources : []
  const recs = Array.isArray(dp?.recommendations) ? dp.recommendations : []

  const tabs: { key: typeof tab; label: string; icon: React.ReactNode }[] = [
    { key: 'schedule', label: 'Schedule', icon: <FiCalendar size={14} /> },
    { key: 'milestones', label: 'Milestones', icon: <FiTarget size={14} /> },
    { key: 'resources', label: 'Resources', icon: <FiBookOpen size={14} /> },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: FG, marginBottom: '0.5rem' }}>Plan Review</h1>
        {dp?.planSummary && <div style={{ ...GLASS, padding: '1rem' }}>{renderMarkdown(dp.planSummary)}</div>}
      </div>

      {syncRes && (
        <div style={{ ...GLASS, padding: '1rem', border: `1px solid rgba(45,140,80,0.4)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}><FiCheckCircle size={16} color={ACCENT} /><span style={{ fontSize: '0.9rem', fontWeight: 600, color: ACCENT }}>Calendar Synced</span></div>
          <p style={{ fontSize: '0.8rem', color: CARD_FG, marginBottom: '0.5rem' }}>{syncRes?.message || 'Events created successfully.'}</p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Total: <strong style={{ color: FG }}>{syncRes?.totalEventsCreated ?? 0}</strong></span>
            <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Study: <strong style={{ color: FG }}>{syncRes?.eventsSummary?.studyBlocks ?? 0}</strong></span>
            <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Exams: <strong style={{ color: FG }}>{syncRes?.eventsSummary?.examReminders ?? 0}</strong></span>
            <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Milestones: <strong style={{ color: FG }}>{syncRes?.eventsSummary?.milestoneCheckpoints ?? 0}</strong></span>
            <span style={{ fontSize: '0.75rem', color: MUTED_FG }}>Startup: <strong style={{ color: FG }}>{syncRes?.eventsSummary?.startupDeadlines ?? 0}</strong></span>
          </div>
          {syncRes?.calendarName && <p style={{ fontSize: '0.7rem', color: MUTED_FG, marginTop: '0.375rem' }}>Calendar: {syncRes.calendarName}</p>}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', borderBottom: `1px solid ${BORDER_COLOR}` }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', padding: '0.625rem 1rem', fontSize: '0.85rem', fontWeight: tab === t.key ? 500 : 400, color: tab === t.key ? ACCENT : MUTED_FG, background: 'transparent', border: 'none', borderBottom: tab === t.key ? `2px solid ${ACCENT}` : '2px solid transparent', cursor: 'pointer', transition: 'all 0.2s', marginBottom: '-1px' }}>{t.icon} {t.label}</button>
        ))}
      </div>

      {/* Schedule Tab */}
      {tab === 'schedule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {schedule.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '2rem 0' }}>No schedule data available.</p> :
            schedule.map((day, di) => {
              const blocks = Array.isArray(day?.timeBlocks) ? day.timeBlocks : []
              return (
                <div key={day?.day || di} style={{ ...GLASS, padding: '1rem' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: FG, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FiCalendar size={14} color={ACCENT} />{day?.day || `Day ${di + 1}`}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    {blocks.map((b, bi) => {
                      const tc = getTypeColor(b?.type)
                      const pb = getPriorityBadge(b?.priority)
                      return (
                        <div key={bi} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.625rem', borderRadius: '0.375rem', background: SECONDARY, borderLeft: `3px solid ${tc}` }}>
                          <div style={{ minWidth: '5.5rem', fontSize: '0.75rem', color: MUTED_FG, fontFamily: 'monospace' }}>{b?.startTime || '??'} - {b?.endTime || '??'}</div>
                          <div style={{ flex: 1 }}><span style={{ fontSize: '0.8rem', color: FG }}>{b?.subject || 'Untitled'}</span></div>
                          <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center', flexShrink: 0 }}>
                            <span style={{ fontSize: '0.65rem', padding: '0.1rem 0.5rem', borderRadius: '0.25rem', background: `${tc}22`, color: tc, textTransform: 'capitalize' }}>{b?.type || 'study'}</span>
                            <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.375rem', borderRadius: '0.25rem', background: pb.bg, color: pb.text }}>{pb.label}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          }
        </div>
      )}

      {/* Milestones Tab */}
      {tab === 'milestones' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {milestones.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '2rem 0' }}>No milestones available.</p> :
            milestones.map((m, i) => {
              const pb = getPriorityBadge(m?.priority)
              const sb = getStatusBadge(m?.status)
              return (
                <div key={m?.id || i} style={{ ...GLASS, padding: '1rem', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: 0, top: '0.75rem', bottom: '0.75rem', width: 3, borderRadius: 2, background: pb.text }} />
                  <div style={{ paddingLeft: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.375rem' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: FG }}>{m?.title || 'Untitled'}</h4>
                      <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.5rem', borderRadius: '0.25rem', background: sb.bg, color: sb.text }}>{sb.label}</span>
                      <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.5rem', borderRadius: '0.25rem', background: pb.bg, color: pb.text }}>{pb.label}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: MUTED_FG, lineHeight: 1.5, marginBottom: '0.5rem' }}>{m?.description || ''}</p>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: MUTED_FG, display: 'flex', alignItems: 'center', gap: '0.25rem' }}><FiCalendar size={11} /> {m?.targetDate || 'No date'}</span>
                      {m?.course && <span style={{ fontSize: '0.65rem', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', background: SECONDARY, color: CARD_FG }}>{m.course}</span>}
                    </div>
                  </div>
                </div>
              )
            })
          }
        </div>
      )}

      {/* Resources Tab */}
      {tab === 'resources' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
          {resources.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '2rem 0', gridColumn: '1 / -1' }}>No resources available.</p> :
            resources.map((r, i) => {
              const tc = getResourceTypeColor(r?.type)
              const dc = getDifficultyColor(r?.difficulty)
              return (
                <div key={i} style={{ ...GLASS, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: FG, flex: 1 }}>{r?.title || 'Untitled'}</h4>
                    {r?.url && <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ color: ACCENT, flexShrink: 0 }}><FiExternalLink size={14} /></a>}
                  </div>
                  <p style={{ fontSize: '0.78rem', color: MUTED_FG, lineHeight: 1.5, flex: 1 }}>{r?.description || ''}</p>
                  <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.5rem', borderRadius: '0.25rem', background: `${tc}22`, color: tc, textTransform: 'capitalize' }}>{r?.type || 'resource'}</span>
                    <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.5rem', borderRadius: '0.25rem', background: `${dc}22`, color: dc, textTransform: 'capitalize' }}>{r?.difficulty || 'N/A'}</span>
                    {r?.course && <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.375rem', borderRadius: '0.25rem', background: SECONDARY, color: CARD_FG }}>{r.course}</span>}
                    {r?.estimatedTime && <span style={{ fontSize: '0.6rem', color: MUTED_FG, display: 'flex', alignItems: 'center', gap: '0.125rem' }}><FiClock size={9} /> {r.estimatedTime}</span>}
                  </div>
                </div>
              )
            })
          }
        </div>
      )}

      {/* Recommendations */}
      {recs.length > 0 && (
        <div style={{ ...GLASS, padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}><FiActivity size={14} color={ACCENT} /><span style={{ fontSize: '0.85rem', fontWeight: 600, color: FG }}>Recommendations</span></div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
            {recs.map((r, i) => (<li key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', fontSize: '0.8rem', color: CARD_FG, lineHeight: 1.5 }}><FiChevronRight size={12} color={ACCENT} style={{ marginTop: '0.2rem', flexShrink: 0 }} />{r}</li>))}
          </ul>
        </div>
      )}

      {/* Study Metrics */}
      {dp?.studyMetrics && (
        <div style={{ ...GLASS, padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}><FiBarChart2 size={14} color={ACCENT} /><span style={{ fontSize: '0.85rem', fontWeight: 600, color: FG }}>Study Metrics</span></div>
          <div className="studyplan-metrics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: SECONDARY, textAlign: 'center' }}><div style={{ fontSize: '1.25rem', fontWeight: 700, color: FG }}>{dp.studyMetrics?.totalStudyHours ?? 0}</div><div style={{ fontSize: '0.7rem', color: MUTED_FG }}>Total Hours/Week</div></div>
            <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: SECONDARY, textAlign: 'center' }}><div style={{ fontSize: '1.25rem', fontWeight: 700, color: FG }}>{dp.studyMetrics?.examPrepHours ?? 0}</div><div style={{ fontSize: '0.7rem', color: MUTED_FG }}>Exam Prep Hours</div></div>
            <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: SECONDARY, textAlign: 'center' }}><div style={{ fontSize: '1.25rem', fontWeight: 700, color: FG }}>{dp.studyMetrics?.startupHours ?? 0}</div><div style={{ fontSize: '0.7rem', color: MUTED_FG }}>Startup Hours</div></div>
          </div>
          {Array.isArray(dp.studyMetrics?.subjectDistribution) && dp.studyMetrics.subjectDistribution.length > 0 && (
            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {dp.studyMetrics.subjectDistribution.map((s, i) => (
                <div key={s?.subject || i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}><span style={{ fontSize: '0.8rem', color: CARD_FG }}>{s?.subject || 'Unknown'}</span><span style={{ fontSize: '0.75rem', color: MUTED_FG }}>{s?.hours || 0}h ({s?.percentage || 0}%)</span></div>
                  <ProgressBarEl percentage={s?.percentage || 0} color={[CHART_1, CHART_2, CHART_3, CHART_4, CHART_5][i % 5]} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: '0.5rem', borderTop: `1px solid ${BORDER_COLOR}` }}>
        <button onClick={onSync} disabled={syncLoading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', background: ACCENT, color: ACCENT_FG, border: 'none', borderRadius: '0.625rem', fontSize: '0.85rem', fontWeight: 500, cursor: syncLoading ? 'not-allowed' : 'pointer', opacity: syncLoading ? 0.7 : 1 }}>
          {syncLoading ? <FiRefreshCw size={14} className="studyplan-spin" /> : <FiCalendar size={14} />}
          {syncLoading ? 'Syncing to Calendar...' : 'Sync to Calendar'}
        </button>
        <button onClick={onRegen} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', background: SECONDARY, color: SECONDARY_FG, border: `1px solid ${BORDER_COLOR}`, borderRadius: '0.625rem', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer' }}><FiRefreshCw size={14} /> Regenerate</button>
        <button onClick={onEdit} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', background: 'transparent', color: MUTED_FG, border: `1px solid ${BORDER_COLOR}`, borderRadius: '0.625rem', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer' }}><FiEdit2 size={14} /> Edit Plan</button>
      </div>
    </div>
  )
}

// ============================================================
// PROGRESS VIEW
// ============================================================

function ProgressViewSection({ plans, completed, onToggle, sampleMode }: { plans: StoredPlan[]; completed: Set<string>; onToggle: (id: string) => void; sampleMode: boolean }) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all')
  const dp = sampleMode && plans.length === 0 ? [{ id: 'sample', createdAt: new Date().toISOString(), data: SAMPLE_PLAN, completedMilestones: ['ms-2'] } as StoredPlan] : plans

  if (dp.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1.5rem', textAlign: 'center' }}>
        <FiTrendingUp size={40} color={MUTED_FG} />
        <div><h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: FG, marginBottom: '0.5rem' }}>No Progress Data</h2><p style={{ fontSize: '0.85rem', color: MUTED_FG }}>Create and complete milestones to track your progress here.</p></div>
      </div>
    )
  }

  const allMs = dp.flatMap(p => Array.isArray(p?.data?.milestones) ? p.data.milestones : [])
  const allComp = new Set<string>([...completed])
  dp.forEach(p => { if (Array.isArray(p?.completedMilestones)) p.completedMilestones.forEach(id => allComp.add(id)) })
  const cc = allMs.filter(m => allComp.has(m?.id)).length
  const tt = allMs.length
  const pct = tt > 0 ? Math.round((cc / tt) * 100) : 0

  const filtered = allMs.filter(m => {
    const isDone = allComp.has(m?.id)
    if (filter === 'completed') return isDone
    if (filter === 'pending') return !isDone && m?.status?.toLowerCase() !== 'overdue'
    if (filter === 'overdue') return m?.status?.toLowerCase() === 'overdue' && !isDone
    return true
  })

  const dist = dp.length > 0 ? (Array.isArray(dp[0]?.data?.studyMetrics?.subjectDistribution) ? dp[0].data.studyMetrics.subjectDistribution : []) : []
  const colors = [CHART_1, CHART_2, CHART_3, CHART_4, CHART_5]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div><h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: FG }}>Progress</h1><p style={{ fontSize: '0.8rem', color: MUTED_FG, marginTop: '0.25rem' }}>Track your milestone completion and study analytics</p></div>

      <div style={{ ...GLASS, padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div><span style={{ fontSize: '2rem', fontWeight: 700, color: FG }}>{pct}%</span><span style={{ fontSize: '0.85rem', color: MUTED_FG, marginLeft: '0.75rem' }}>Overall Completion</span></div>
          <div style={{ textAlign: 'right' }}><span style={{ fontSize: '0.85rem', color: FG, fontWeight: 500 }}>{cc}</span><span style={{ fontSize: '0.8rem', color: MUTED_FG }}> / {tt} milestones</span></div>
        </div>
        <ProgressBarEl percentage={pct} color={ACCENT} height="0.75rem" />
      </div>

      <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
        {(['all', 'pending', 'completed', 'overdue'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '0.375rem 0.875rem', borderRadius: '0.5rem', fontSize: '0.8rem', border: `1px solid ${filter === f ? ACCENT : BORDER_COLOR}`, background: filter === f ? `${ACCENT}22` : 'transparent', color: filter === f ? ACCENT : MUTED_FG, cursor: 'pointer', textTransform: 'capitalize' }}>{f}</button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {filtered.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '2rem 0' }}>No milestones match this filter.</p> :
          filtered.map((m, i) => {
            const isDone = allComp.has(m?.id)
            const pb = getPriorityBadge(m?.priority)
            return (
              <div key={m?.id || i} style={{ ...GLASS, padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: isDone ? 0.7 : 1 }}>
                <button onClick={() => m?.id && onToggle(m.id)} style={{ width: '1.25rem', height: '1.25rem', borderRadius: '0.25rem', flexShrink: 0, border: `1.5px solid ${isDone ? ACCENT : BORDER_COLOR}`, background: isDone ? ACCENT : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}>
                  {isDone && <FiCheck size={12} color={ACCENT_FG} />}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '0.85rem', fontWeight: 500, color: FG, textDecoration: isDone ? 'line-through' : 'none' }}>{m?.title || 'Untitled'}</p>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.7rem', color: MUTED_FG, display: 'flex', alignItems: 'center', gap: '0.2rem' }}><FiCalendar size={10} />{m?.targetDate || 'No date'}</span>
                    {m?.course && <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.375rem', borderRadius: '0.25rem', background: SECONDARY, color: CARD_FG }}>{m.course}</span>}
                    <span style={{ fontSize: '0.6rem', padding: '0.1rem 0.375rem', borderRadius: '0.25rem', background: pb.bg, color: pb.text }}>{pb.label}</span>
                  </div>
                </div>
              </div>
            )
          })
        }
      </div>

      <div style={{ ...GLASS, padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><FiBarChart2 size={16} color={ACCENT} /><span style={{ fontSize: '0.9rem', fontWeight: 600, color: FG }}>Study Time Distribution</span></div>
        {dist.length === 0 ? <p style={{ fontSize: '0.8rem', color: MUTED_FG, textAlign: 'center', padding: '1rem 0' }}>No distribution data.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {dist.map((s, i) => (
              <div key={s?.subject || i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}><span style={{ fontSize: '0.8rem', color: CARD_FG }}>{s?.subject || 'Unknown'}</span><span style={{ fontSize: '0.75rem', color: MUTED_FG }}>{s?.hours || 0}h ({s?.percentage || 0}%)</span></div>
                <ProgressBarEl percentage={s?.percentage || 0} color={colors[i % 5]} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// MAIN PAGE EXPORT
// ============================================================

export default function Page() {
  const [view, setView] = useState<ViewType>('dashboard')
  const [plans, setPlans] = useState<StoredPlan[]>([])
  const [currentPlan, setCurrentPlan] = useState<StudyPlanData | null>(null)
  const [currentForm, setCurrentForm] = useState<StoredPlan['formData']>(undefined)
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [sampleMode, setSampleMode] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [syncRes, setSyncRes] = useState<CalendarSyncData | null>(null)
  const [syncLoading, setSyncLoading] = useState(false)
  const [syncError, setSyncError] = useState('')
  const [activeAgent, setActiveAgent] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = loadPlans()
    setPlans(stored)
    if (stored.length > 0) {
      setCurrentPlan(stored[0].data)
      setCurrentForm(stored[0].formData)
    }
    setCompleted(loadCompletedMilestones())
  }, [])

  useEffect(() => { if (mounted) saveCompletedMilestones(completed) }, [completed, mounted])

  const handleCreated = useCallback((data: StudyPlanData, formData: any) => {
    const np: StoredPlan = { id: `plan-${Date.now()}`, createdAt: new Date().toISOString(), data, completedMilestones: [], formData }
    const updated = [np, ...plans]
    setPlans(updated)
    savePlans(updated)
    setCurrentPlan(data)
    setCurrentForm(formData)
    setView('review')
  }, [plans])

  const handleSync = useCallback(async () => {
    const p = currentPlan || (sampleMode ? SAMPLE_PLAN : null)
    if (!p) return
    setSyncLoading(true); setSyncError(''); setSyncRes(null); setActiveAgent(CALENDAR_SYNC_AGENT_ID)
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      const msg = `Please create Google Calendar events for the following study plan:\n\n${JSON.stringify(p)}\n\nTimezone: ${tz}`
      const result = await callAIAgent(msg, CALENDAR_SYNC_AGENT_ID)
      if (result.success) {
        const parsed = parseCalendarSyncResponse(result)
        if (parsed) setSyncRes(parsed)
        else {
          setSyncRes({ totalEventsCreated: 0, eventsSummary: { studyBlocks: 0, examReminders: 0, milestoneCheckpoints: 0, startupDeadlines: 0 }, calendarName: '', syncStatus: 'completed', message: 'Calendar sync completed. Check your Google Calendar for events.' })
        }
      } else { setSyncError(result.error || 'Calendar sync failed. Please try again.') }
    } catch (e: any) { setSyncError(e?.message || 'An unexpected error occurred during sync.') }
    setSyncLoading(false); setActiveAgent(null)
  }, [currentPlan, sampleMode])

  const handleToggle = useCallback((id: string) => {
    setCompleted(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }, [])

  if (!mounted) {
    return <div style={{ minHeight: '100vh', background: BG, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ color: MUTED_FG, fontSize: '0.9rem' }}>Loading...</div></div>
  }

  return (
    <ErrorBoundary>
      <div style={{ minHeight: '100vh', background: BG, color: FG, fontFamily: 'system-ui, -apple-system, sans-serif', lineHeight: 1.6 }}>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes studyplan-spin-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .studyplan-spin { animation: studyplan-spin-kf 1s linear infinite; }
          @keyframes studyplan-pulse-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
          .studyplan-pulse { animation: studyplan-pulse-kf 2s ease-in-out infinite; }
          @media (max-width: 768px) {
            .studyplan-sidebar { transform: translateX(-100%); }
            .studyplan-sidebar-open { transform: translateX(0) !important; }
            .main-content-area { margin-left: 0 !important; }
            .studyplan-mobile-close { display: block !important; }
            .studyplan-mobile-btn { display: flex !important; }
            .studyplan-stat-grid { grid-template-columns: repeat(2, 1fr) !important; }
            .studyplan-two-col { grid-template-columns: 1fr !important; }
            .studyplan-form-row { grid-template-columns: 1fr !important; }
            .studyplan-metrics-grid { grid-template-columns: 1fr !important; }
          }
        ` }} />

        <SidebarNav currentView={view} onNav={setView} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />

        <main className="main-content-area" style={{ marginLeft: '240px', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <header style={{ padding: '0.75rem 1.5rem', borderBottom: `1px solid ${BORDER_COLOR}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: CARD_BG }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button onClick={() => setMobileOpen(true)} className="studyplan-mobile-btn" style={{ display: 'none', alignItems: 'center', justifyContent: 'center', width: '2rem', height: '2rem', background: 'none', border: 'none', color: FG, cursor: 'pointer' }}><FiMenu size={20} /></button>
              {activeAgent && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.75rem', borderRadius: '1rem', background: `rgba(45,140,80,0.1)`, border: `1px solid rgba(45,140,80,0.25)` }}>
                  <div className="studyplan-pulse" style={{ width: 6, height: 6, borderRadius: '50%', background: ACCENT }} />
                  <span style={{ fontSize: '0.7rem', color: ACCENT }}>{activeAgent === STUDY_PLAN_MANAGER_ID ? 'Study Plan Manager' : 'Calendar Sync Agent'} working...</span>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.8rem', color: MUTED_FG, userSelect: 'none' }}>
                Sample Data
                <div onClick={() => setSampleMode(!sampleMode)} style={{ width: '2.25rem', height: '1.25rem', borderRadius: '0.625rem', background: sampleMode ? ACCENT : MUTED, position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}>
                  <div style={{ width: '0.9rem', height: '0.9rem', borderRadius: '50%', background: '#fff', position: 'absolute', top: '0.175rem', left: sampleMode ? '1.15rem' : '0.2rem', transition: 'left 0.2s' }} />
                </div>
              </label>
            </div>
          </header>

          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
            {view === 'dashboard' && <DashboardView plans={plans} sampleMode={sampleMode} onNav={setView} completed={completed} />}
            {view === 'create' && <CreatePlanView onCreated={handleCreated} existingForm={currentForm} sampleMode={sampleMode} />}
            {view === 'review' && <PlanReviewView plan={currentPlan} onSync={handleSync} onRegen={() => setView('create')} onEdit={() => setView('create')} syncRes={syncRes} syncLoading={syncLoading} sampleMode={sampleMode} />}
            {view === 'progress' && <ProgressViewSection plans={plans} completed={completed} onToggle={handleToggle} sampleMode={sampleMode} />}
          </div>

          {syncError && (
            <div style={{ position: 'fixed', bottom: '1rem', right: '1rem', ...GLASS, padding: '0.75rem 1rem', border: `1px solid ${DESTRUCTIVE}`, display: 'flex', alignItems: 'center', gap: '0.5rem', maxWidth: '24rem', zIndex: 100 }}>
              <FiAlertCircle size={14} color={DESTRUCTIVE} />
              <span style={{ fontSize: '0.8rem', color: 'hsl(0,70%,65%)', flex: 1 }}>{syncError}</span>
              <button onClick={() => setSyncError('')} style={{ background: 'none', border: 'none', color: MUTED_FG, cursor: 'pointer', padding: '0.25rem' }}><FiX size={14} /></button>
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}

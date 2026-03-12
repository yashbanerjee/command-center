"use client"

import React from 'react'
import {
  ChevronRight,
  Moon,
  Sun,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from "@/lib/utils"

const TAB_LABELS = {
  roadmap: 'Roadmap',
  features: 'Features',
  tasks: 'Tasks',
  docs: 'Docs',
  decisions: 'Decisions',
}

const TAB_ICONS = {
  roadmap: '▦',
  features: '◈',
  tasks: '✓',
  docs: '⊡',
  decisions: '◎',
}

export function Header({ activeTab, data }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => { setMounted(true) }, [])

  let stats = []
  if (data && data.roadmap && data.features && data.tasks) {
    const doneTasks     = data.tasks.filter(t => t.status === 'done').length
    const doneFeatures  = data.features.filter(f => f.status === 'done').length
    const activeMilestones = data.roadmap.filter(r => r.status === 'on-track' || r.status === 'at-risk').length
    const offTrack      = data.roadmap.filter(r => r.status === 'off-track').length
    const taskPct       = data.tasks.length ? Math.round((doneTasks / data.tasks.length) * 100) : 0

    stats = [
      {
        label: 'Tasks',
        value: `${doneTasks}/${data.tasks.length}`,
        sub: `${taskPct}%`,
        icon: CheckCircle2,
        color: 'text-emerald-500',
        bg: 'bg-emerald-500/10',
      },
      {
        label: 'Features',
        value: `${doneFeatures}/${data.features.length}`,
        sub: 'done',
        icon: TrendingUp,
        color: 'text-indigo-400',
        bg: 'bg-indigo-500/10',
      },
      {
        label: 'Active',
        value: activeMilestones,
        sub: 'milestones',
        icon: Activity,
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
      },
      {
        label: 'Off Track',
        value: offTrack,
        sub: offTrack > 0 ? 'needs attention' : 'all clear',
        icon: AlertTriangle,
        color: offTrack > 0 ? 'text-red-400' : 'text-emerald-500',
        bg: offTrack > 0 ? 'bg-red-500/10' : 'bg-emerald-500/10',
        alert: offTrack > 0,
      },
    ]
  }

  return (
    <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-5 shrink-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <span className="font-semibold text-muted-foreground/60 text-xs font-mono">SAFE AI</span>
        <ChevronRight className="w-3 h-3 text-muted-foreground/30" />
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground/50">{TAB_ICONS[activeTab]}</span>
          <span className="font-semibold text-foreground text-sm">{TAB_LABELS[activeTab] || activeTab}</span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        {/* Stats Strip */}
        {stats.length > 0 && (
          <div className="hidden md:flex items-center gap-1">
            {stats.map((s) => {
              const Icon = s.icon
              return (
                <div
                  key={s.label}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg",
                    s.bg,
                    s.alert && "ring-1 ring-red-500/30"
                  )}
                >
                  <Icon className={cn("w-3 h-3 shrink-0", s.color)} />
                  <div className="flex flex-col leading-none">
                    <span className={cn("text-xs font-bold", s.color)}>{s.value}</span>
                    <span className="text-[9px] text-muted-foreground/60 font-mono uppercase tracking-wider">{s.label}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Divider */}
        {stats.length > 0 && <div className="hidden md:block w-px h-5 bg-border" />}

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-1.5 hover:bg-accent rounded-lg text-muted-foreground hover:text-foreground transition-all"
          aria-label="Toggle theme"
        >
          {mounted
            ? theme === 'dark'
              ? <Sun className="w-4 h-4" />
              : <Moon className="w-4 h-4" />
            : <div className="w-4 h-4" />
          }
        </button>
      </div>
    </header>
  )
}

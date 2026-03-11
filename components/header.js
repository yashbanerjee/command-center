"use client"

import React from 'react'
import { 
  ChevronRight, 
  PanelLeft, 
  Moon, 
  Sun 
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from "@/lib/utils"

export function Header({ activeTab, data }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])
  
  const getTabLabel = (id) => {
    const labels = {
      roadmap: 'Roadmap',
      features: 'Features',
      tasks: 'Tasks',
      docs: 'Docs',
      decisions: 'Decisions'
    }
    return labels[id] || id
  }

  // Calculate Stats
  let stats = [];
  if (data && data.roadmap && data.features && data.tasks) {
    const doneTasks = data.tasks.filter(t => t.status === 'done').length;
    const doneFeatures = data.features.filter(f => f.status === 'done').length;
    const activeMilestones = data.roadmap.filter(r => r.status === 'on-track' || r.status === 'at-risk').length;
    const offTrack = data.roadmap.filter(r => r.status === 'off-track').length;

    stats = [
      { label: 'Tasks Done', value: `${doneTasks}/${data.tasks.length}`, color: 'bg-indigo-500' },
      { label: 'Features Done', value: `${doneFeatures}/${data.features.length}`, color: 'bg-emerald-500' },
      { label: 'Active Milestones', value: activeMilestones, color: 'bg-orange-500' },
      { label: 'Off Track', value: offTrack, color: offTrack > 0 ? 'bg-red-500' : 'bg-emerald-500', alert: offTrack > 0 },
    ];
  }

  return (
    <header className="h-12 border-b border-border bg-background flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-3 text-sm">
        <button className="p-1 hover:bg-accent rounded-md text-muted-foreground transition-colors mr-2">
          <PanelLeft className="w-4 h-4" />
        </button>
        <span className="font-medium text-muted-foreground">SAFE AI</span>
        <ChevronRight className="w-3 h-3 text-muted-foreground/50" />
        <span className="font-medium">{getTabLabel(activeTab)}</span>
      </div>

      <div className="flex items-center gap-6">
        {/* Horizontal Stats within Top Bar */}
        {stats.length > 0 && (
          <div className="flex items-center gap-4 text-xs">
            {stats.map(s => (
              <div key={s.label} className={cn("flex flex-col", s.alert && "text-red-500")}>
                <span className="text-[9px] uppercase tracking-widest text-muted-foreground font-bold">{s.label}</span>
                <span className="font-semibold">{s.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Theme Toggle */}
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-1.5 hover:bg-accent rounded-md text-muted-foreground hover:text-foreground transition-colors"
        >
          {mounted ? (theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />) : <div className="w-4 h-4" />}
        </button>
      </div>
    </header>
  )
}

"use client"

import React from 'react'
import {
  CheckSquare,
  FileText,
  Flag,
  MessageSquare,
  Layout,
  Sparkles,
} from 'lucide-react'
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { id: 'roadmap',   label: 'Roadmap',    icon: Flag,         color: '#818cf8' },
  { id: 'features',  label: 'Features',   icon: Layout,       color: '#34d399' },
  { id: 'tasks',     label: 'Tasks',      icon: CheckSquare,  color: '#fb923c' },
  { id: 'docs',      label: 'Docs',       icon: FileText,     color: '#60a5fa' },
  { id: 'decisions', label: 'Decisions',  icon: MessageSquare,color: '#c084fc' },
]

export function Sidebar({ activeTab, setActiveTab }) {
  return (
    <div className="w-[220px] h-screen flex flex-col shrink-0 overflow-hidden border-r border-border bg-card">

      {/* Brand / Workspace */}
      <div className="px-4 pt-5 pb-4 flex items-center gap-3 border-b border-border/60">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-foreground leading-tight truncate">SAFE AI</p>
          <p className="text-[10px] text-muted-foreground/70 font-mono leading-tight mt-0.5">Vedha Technologies</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 pt-2 pb-4 space-y-0.5 overflow-y-auto">
        <p className="px-2 mb-2 text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-widest font-mono">Project</p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-all duration-150",
                active
                  ? "bg-primary/10 text-primary font-semibold shadow-none"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              )}
            >
              <Icon
                className="w-4 h-4 shrink-0 transition-colors"
                style={active ? { color: item.color } : {}}
              />
              <span className="text-[13px]">{item.label}</span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          )
        })}
      </nav>

    </div>
  )
}

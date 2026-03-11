"use client"

import React from 'react'
import { 
  BarChart2, 
  CheckSquare, 
  FileText, 
  Flag, 
  MessageSquare, 
  Search, 
  Settings, 
  Plus,
  ChevronDown,
  Layout
} from 'lucide-react'
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { id: 'roadmap',   label: 'Roadmap',    icon: Flag },
  { id: 'features',  label: 'Features',   icon: Layout },
  { id: 'tasks',     label: 'Tasks',      icon: CheckSquare },
  { id: 'docs',      label: 'Docs',       icon: FileText },
  { id: 'decisions', label: 'Decisions', icon: MessageSquare },
]

export function Sidebar({ activeTab, setActiveTab }) {
  return (
    <div className="w-64 h-screen border-r border-border bg-card flex flex-col shrink-0 overflow-hidden">
      {/* Workspace Switcher */}
      <div className="p-4 flex items-center justify-between group cursor-pointer hover:bg-accent/50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-[10px] font-bold text-primary-foreground">
            S
          </div>
          <span className="font-semibold text-sm">SAFE AI</span>
        </div>
        <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
      </div>

      {/* Action Buttons */}
      <div className="px-3 mb-4 space-y-1">
        <button className="w-full flex items-center gap-3 px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground rounded-md transition-colors group">
          <Search className="w-4 h-4" />
          <span>Search</span>
          <span className="ml-auto text-[10px] font-medium bg-accent px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">⌘K</span>
        </button>
        {/* <button className="w-full flex items-center gap-3 px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground rounded-md transition-colors group">
          <Plus className="w-4 h-4" />
          <span>New Issue</span>
          <span className="ml-auto text-[10px] font-medium bg-accent px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">C</span>
        </button> */}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        <div className="mb-4">
          <div className="px-3 mb-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">Project</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-1.5 text-sm rounded-md transition-colors",
                  active 
                    ? "bg-accent text-foreground font-medium" 
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-4 h-4", active ? "text-primary" : "text-muted-foreground")} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Footer Settings */}
      {/* <div className="p-3 border-t border-border mt-auto">
        <button className="w-full flex items-center gap-3 px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground rounded-md transition-colors">
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
        <div className="mt-4 flex items-center gap-3 px-3 py-1.5">
          <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-[10px] font-bold">
            YB
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium">Yash Banerjee</span>
            <span className="text-[10px] text-muted-foreground">Free Plan</span>
          </div>
        </div>
      </div> */}
    </div>
  )
}

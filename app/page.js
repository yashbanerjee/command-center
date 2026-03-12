'use client';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Dialog as DialogUI, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { Badge as BadgeUI } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  BarChart2, 
  CheckSquare, 
  FileText, 
  Flag, 
  MessageSquare, 
  Search, 
  Settings, 
  Plus,
  Minus,
  ChevronDown,
  Layout
} from 'lucide-react'
import { cn } from "@/lib/utils"

// ─── Constants ────────────────────────────────────────────────────────────────
const PHASES = ['Planning', 'Development', 'Deployment', 'Marketing'];
const PHASE_COLORS = {
  Planning:    { bg: 'rgba(99, 102, 241, 0.1)', border: '#6366f1', text: '#a5b4fc', dot: '#6366f1' },
  Development: { bg: 'rgba(34, 197, 94, 0.1)',  border: '#22c55e', text: '#86efac', dot: '#22c55e' },
  Deployment:  { bg: 'rgba(249, 115, 22, 0.1)', border: '#f97316', text: '#fdba74', dot: '#f97316' },
  Marketing:   { bg: 'rgba(168, 85, 247, 0.1)', border: '#a855f7', text: '#d8b4fe', dot: '#a855f7' },
};
const STATUS_META = {
  'on-track':   { bg: 'rgba(34, 197, 94, 0.1)',  text: '#86efac', label: 'On Track', dot: '#22c55e' },
  'off-track':  { bg: 'rgba(239, 68, 68, 0.1)',  text: '#fca5a5', label: 'Off Track', dot: '#ef4444' },
  'at-risk':    { bg: 'rgba(234, 179, 8, 0.1)',  text: '#fde047', label: 'At Risk',  dot: '#eab308' },
  'completed':  { bg: 'rgba(59, 130, 246, 0.1)', text: '#93c5fd', label: 'Completed', dot: '#3b82f6' },
  'not-started':{ bg: 'rgba(156, 163, 175, 0.1)', text: '#d1d5db', label: 'Not Started', dot: '#9ca3af' },
  // task/feature statuses
  'done':    { bg: 'rgba(34, 197, 94, 0.1)', text: '#86efac', label: 'Done' },
  'active':  { bg: 'rgba(59, 130, 246, 0.1)', text: '#93c5fd', label: 'Active' },
  'upcoming':{ bg: 'rgba(156, 163, 175, 0.1)', text: '#d1d5db', label: 'Upcoming' },
  'draft':   { bg: 'rgba(234, 179, 8, 0.1)', text: '#fde047', label: 'Draft' },
  'archived':{ bg: 'rgba(75, 85, 99, 0.1)', text: '#9ca3af', label: 'Archived' },
};
const PRIORITY_META = {
  critical: { bg: 'rgba(239, 68, 68, 0.1)', text: '#fca5a5', label: 'Critical' },
  high:     { bg: 'rgba(249, 115, 22, 0.1)', text: '#fdba74', label: 'High' },
  medium:   { bg: 'rgba(234, 179, 8, 0.1)', text: '#fde047', label: 'Medium' },
  low:      { bg: 'rgba(34, 197, 94, 0.1)', text: '#86efac', label: 'Low' },
};
const ASSIGNEE_COLORS = { Founders: '#818cf8', 'Dev Team': '#34d399', Support: '#fb923c' };
const TABS = ['roadmap', 'features', 'tasks', 'docs', 'decisions'];

// ─── API helpers ──────────────────────────────────────────────────────────────
const api = {
  get: (path) => fetch(path).then(r => r.json()),
  post: (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  put: (path, body) => fetch(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  del: (path) => fetch(path, { method: 'DELETE' }).then(r => r.json()),
};

// ─── Small UI ─────────────────────────────────────────────────────────────────
const lbl = { display: 'block', fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', marginBottom: 6, fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.07em' };
const CV = { bg: 'hsl(var(--card))', fg: 'hsl(var(--foreground))', muted: 'hsl(var(--muted-foreground))', border: 'hsl(var(--border))', muted_bg: 'hsl(var(--muted))', accent_bg: 'hsl(var(--accent))' };

function Badge({ meta }) {
  if (!meta) return null;
  return (
    <BadgeUI 
      variant="secondary"
      className="font-mono text-[10px] uppercase tracking-wider h-5"
      style={{ background: meta.bg, color: meta.text, border: 'none' }}
    >
      {meta.label || '—'}
    </BadgeUI>
  );
}

function PhaseBtn({ phase, active, onClick }) {
  return (
    <Button 
      onClick={onClick} 
      variant={active ? "default" : "outline"} 
      className="rounded-full px-4 h-8 text-xs font-semibold"
    >
      {phase}
    </Button>
  );
}

function Btn({ onClick, children, variant = 'primary', style = {}, disabled, className }) {
  const v = variant === 'primary' ? 'default' : variant === 'secondary' ? 'secondary' : variant === 'ghost' ? 'ghost' : variant === 'danger' ? 'destructive' : 'default';
  return (
    <Button 
      onClick={onClick} 
      variant={v} 
      style={style} 
      disabled={disabled}
      className={cn("font-semibold h-9", className)}
    >
      {children}
    </Button>
  );
}

function Sel({ value, onChange, options, style = {} }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full h-10" style={style}>
        <SelectValue placeholder="Select..." />
      </SelectTrigger>
      <SelectContent>
        {options.map(o => (
          <SelectItem key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Inp({ value, onChange, placeholder, type = 'text', style = {} }) {
  return (
    <Input 
      type={type} 
      value={value} 
      onChange={e => onChange(e.target.value)} 
      placeholder={placeholder} 
      style={style} 
    />
  );
}

function Txta({ value, onChange, placeholder, rows = 2 }) {
  return (
    <textarea 
      value={value} 
      onChange={e => onChange(e.target.value)} 
      placeholder={placeholder} 
      rows={rows} 
      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    />
  );
}

function Modal({ title, onClose, children }) {
  return (
    <DialogUI open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[80vh] overflow-y-auto pr-2 scrollbar-hide">
          {children}
        </div>
      </DialogContent>
    </DialogUI>
  );
}

function Spinner() {
  return (
    <div className="flex justify-center p-12">
      <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
    </div>
  );
}


// function StatsBar({ roadmap, features, tasks, docs }) {
//   const doneTasks = tasks.filter(t => t.status === 'done').length;
//   const doneFeatures = features.filter(f => f.status === 'done').length;
//   const activeMilestones = roadmap.filter(r => r.status === 'on-track' || r.status === 'at-risk').length;
//   const offTrack = roadmap.filter(r => r.status === 'off-track').length;
// 
//   const stats = [
//     { label: 'Tasks Done', value: `${doneTasks}/${tasks.length}`, pct: tasks.length ? doneTasks / tasks.length : 0, color: 'bg-indigo-500' },
//     { label: 'Features Done', value: `${doneFeatures}/${features.length}`, pct: features.length ? doneFeatures / features.length : 0, color: 'bg-emerald-500' },
//     { label: 'Active Milestones', value: activeMilestones, pct: null, color: 'bg-orange-500' },
//     { label: 'Off Track', value: offTrack, pct: null, color: offTrack > 0 ? 'bg-red-500' : 'bg-emerald-500', alert: offTrack > 0 },
//   ];
// 
//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//       {stats.map(s => (
//         <Card key={s.label} className={cn("transition-all", s.alert && "border-red-500/50 bg-red-500/5")}>
//           <CardHeader className="p-4 pb-2">
//             <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{s.label}</p>
//             <CardTitle className={cn("text-2xl font-bold tracking-tight", s.alert && "text-red-500")}>
//               {s.value}
//             </CardTitle>
//           </CardHeader>
//           {s.pct !== null && (
//             <CardContent className="p-4 pt-0">
//               <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden mt-2">
//                 <div 
//                   className={cn("h-full rounded-full transition-all duration-700", s.color)} 
//                   style={{ width: `${s.pct * 100}%` }} 
//                 />
//               </div>
//             </CardContent>
//           )}
//         </Card>
//       ))}
//     </div>
//   );
// }

// ─── ROADMAP TAB ──────────────────────────────────────────────────────────────
const ROADMAP_STATUSES = ['not-started', 'on-track', 'at-risk', 'off-track', 'completed'];

// ─── GANTT CHART ──────────────────────────────────────────────────────────────
const ZOOM_STEPS = [600, 900, 1300, 1900, 2800, 4200, 6400]; // chart track widths in px
const FIT_WIDTH = null; // sentinel for "fit all"

function GanttChart({ items }) {
  const [zoomIdx, setZoomIdx] = useState(null); // null = fit-all mode
  const containerRef = useRef(null);
  const [trackWidth, setTrackWidth] = useState(600);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Measure container to set fit-all width
  useEffect(() => {
    if (zoomIdx !== null) return;
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver(() => {
      const lw = 180;
      const w = el.clientWidth - lw - 2;
      setTrackWidth(Math.max(400, w));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [zoomIdx]);

  useEffect(() => {
    if (zoomIdx !== null) {
      setTrackWidth(ZOOM_STEPS[zoomIdx]);
    }
  }, [zoomIdx]);

  const zoomIn  = () => setZoomIdx(i => i === null ? 1 : Math.min(i + 1, ZOOM_STEPS.length - 1));
  const zoomOut = () => setZoomIdx(i => i === null ? Math.max(0, ZOOM_STEPS.indexOf(ZOOM_STEPS.find(s => s < trackWidth) ?? ZOOM_STEPS[0])) : Math.max(0, i - 1));
  const fitAll  = () => setZoomIdx(null);

  const validItems = items.filter(i => i.startDate && i.endDate);
  if (validItems.length === 0) {
    return (
      <div style={{ padding: '48px 0', textAlign: 'center', color: CV.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        No milestones with dates to display. Add milestones with start and end dates.
      </div>
    );
  }

  const allDates = validItems.flatMap(i => [new Date(i.startDate), new Date(i.endDate)]);
  let chartStart = new Date(Math.min(...allDates));
  let chartEnd   = new Date(Math.max(...allDates));
  if (today < chartStart) chartStart = new Date(today);
  if (today > chartEnd)   chartEnd   = new Date(today);
  chartStart = new Date(chartStart.getFullYear(), chartStart.getMonth() - 1, 1);
  chartEnd   = new Date(chartEnd.getFullYear(),   chartEnd.getMonth()   + 2, 0);

  const totalMs   = chartEnd - chartStart;
  const px        = (d) => Math.max(0, ((new Date(d) - chartStart) / totalMs) * trackWidth);
  const todayPx   = px(today);

  // Month columns
  const months = [];
  let cur = new Date(chartStart.getFullYear(), chartStart.getMonth(), 1);
  while (cur <= chartEnd) {
    const mStart = new Date(cur);
    const mEnd   = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
    months.push({ label: mStart.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), left: px(mStart), width: Math.min(trackWidth, px(new Date(mEnd.getTime() + 86400000))) - px(mStart) });
    cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
  }

  const LABEL_W = 180;
  const atMin = zoomIdx === 0;
  const atMax = zoomIdx === ZOOM_STEPS.length - 1;

  const zoomBtnStyle = (disabled) => ({
    width: 28, height: 28, borderRadius: 6, border: `1.5px solid ${CV.border}`,
    background: CV.bg, color: disabled ? CV.muted : CV.fg,
    fontSize: 16, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all .15s', lineHeight: 1, opacity: disabled ? 0.4 : 1,
  });

  return (
    <div className="space-y-4">
      {/* Zoom toolbar */}
      <div className="flex items-center justify-end gap-3">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Zoom</span>
        <div className="flex items-center bg-secondary/30 p-1 rounded-md border border-border/50">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={zoomOut}
            disabled={atMin}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={zoomIn}
            disabled={atMax}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <div className="w-px h-4 bg-border/50 mx-1" />
          <Button
            variant={zoomIdx === null ? "secondary" : "ghost"}
            size="sm"
            className="h-7 px-3 text-[10px] font-bold uppercase tracking-wider"
            onClick={fitAll}
          >
            Fit All
          </Button>
        </div>
      </div>

      {/* Scrollable canvas */}
      <div ref={containerRef} className="overflow-x-auto rounded-xl border border-border/50 bg-secondary/5 scrollbar-hide">
        <div style={{ width: LABEL_W + trackWidth + 2, minWidth: '100%' }} className="relative py-6">

          {/* Month header */}
          <div className="flex mb-4 h-6 relative opacity-70">
            <div style={{ width: LABEL_W }} className="shrink-0" />
            <div style={{ width: trackWidth }} className="relative shrink-0">
              {months.map((m, i) => (
                <div key={i} style={{ position: 'absolute', left: m.left }} className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest whitespace-nowrap pl-2 border-l border-border/20 h-full">
                  {m.label}
                </div>
              ))}
              {/* Today marker on header */}
              {todayPx >= 0 && todayPx <= trackWidth && (
                <div style={{ position: 'absolute', top: 0, height: 9999, left: todayPx, width: 2 }} className="bg-red-500/40 z-10" />
              )}
            </div>
          </div>

          {/* Phase groups */}
          {PHASES.map(phase => {
            const group = validItems.filter(i => i.phase === phase);
            if (!group.length) return null;
            const pc = PHASE_COLORS[phase];
            return (
              <div key={phase} style={{ marginBottom: 10 }}>
                {/* Phase header */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4, paddingBottom: 4, borderBottom: `1.5px solid ${pc.border}22` }}>
                  <div style={{ width: LABEL_W, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 3, height: 16, borderRadius: 2, background: pc.border }} />
                    <span style={{ fontWeight: 700, fontSize: 11, color: pc.text, fontFamily: "'DM Sans', sans-serif", textTransform: 'uppercase', letterSpacing: '0.06em' }}>{phase}</span>
                  </div>
                  <div style={{ width: trackWidth, height: 1, background: `${pc.border}22`, flexShrink: 0, position: 'relative' }}>
                    {todayPx >= 0 && todayPx <= trackWidth && (
                      <div style={{ position: 'absolute', top: -6, bottom: -6, left: todayPx, width: 2, background: '#ef444422' }} />
                    )}
                  </div>
                </div>

                {/* Milestone rows */}
                {group.map(item => {
                  const sm = STATUS_META[item.status] || STATUS_META['not-started'];
                  const barLeft  = px(item.startDate);
                  const barRight = px(new Date(new Date(item.endDate).getTime() + 86400000));
                  const barW     = Math.max(4, barRight - barLeft);
                  const showLabel = barW > 60;
                  return (
                    <div key={item._id} style={{ display: 'flex', alignItems: 'center', marginBottom: 6, minHeight: 36 }}>
                      {/* Label column */}
                      <div style={{ width: LABEL_W, flexShrink: 0, paddingRight: 12 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: CV.fg, fontFamily: "'DM Sans', sans-serif", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.title}</div>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 2 }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: sm.dot, display: 'inline-block', flexShrink: 0 }} />
                          <span style={{ fontSize: 10, color: sm.text, fontFamily: "'DM Mono', monospace" }}>{sm.label}</span>
                        </div>
                      </div>
                      {/* Bar track */}
                      <div style={{ width: trackWidth, flexShrink: 0, position: 'relative', height: 36, background: CV.muted_bg, borderRadius: 6, overflow: 'visible', opacity: 0.9 }}>
                        {/* Month grid lines */}
                        {months.map((m, i) => (
                          <div key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: m.left, width: 1, background: CV.border, zIndex: 0 }} />
                        ))}
                        {/* Milestone bar */}
                        <div
                          title={`${item.title}\n${item.startDate} → ${item.endDate}`}
                          style={{
                            position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                            left: barLeft, width: barW, height: 22,
                            background: sm.dot, borderRadius: 6,
                            opacity: item.status === 'completed' ? 0.55 : 0.9,
                            zIndex: 2, display: 'flex', alignItems: 'center', paddingLeft: 8,
                            boxShadow: `0 1px 4px ${sm.dot}44`, overflow: 'hidden',
                          }}
                        >
                          {showLabel && <span style={{ fontSize: 10, color: '#fff', fontWeight: 700, fontFamily: "'DM Mono', monospace", whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '0.02em' }}>{item.title}</span>}
                        </div>
                        {/* Hard deadline flag */}
                        {item.isDeadlineFlagged && item.deadline && (
                          <div style={{ position: 'absolute', top: 0, bottom: 0, left: px(item.deadline), width: 2, background: '#ef4444', zIndex: 4, borderRadius: 1 }}>
                            <span style={{ position: 'absolute', top: -2, left: 2, fontSize: 10, background: '#fee2e2', color: '#b91c1c', borderRadius: 4, padding: '1px 4px', fontFamily: "'DM Mono', monospace", fontWeight: 700, whiteSpace: 'nowrap' }}>🚨</span>
                          </div>
                        )}
                        {/* Today line */}
                        {todayPx >= 0 && todayPx <= trackWidth && (
                          <div style={{ position: 'absolute', top: -4, bottom: -4, left: todayPx, width: 2, background: '#ef4444', zIndex: 5, pointerEvents: 'none', borderRadius: 1 }} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Today label footer */}
          <div style={{ display: 'flex', marginTop: 8, height: 20 }}>
            <div style={{ width: LABEL_W, flexShrink: 0 }} />
            <div style={{ width: trackWidth, position: 'relative', flexShrink: 0 }}>
              {todayPx >= 0 && todayPx <= trackWidth && (
                <div style={{ position: 'absolute', left: todayPx, transform: 'translateX(-50%)', pointerEvents: 'none' }}>
                  <span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", fontWeight: 700, color: '#ef4444', background: CV.bg, border: '1.5px solid #ef4444', borderRadius: 4, padding: '1px 6px', whiteSpace: 'nowrap' }}>
                    Today · {today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function RoadmapTab({ items, reload }) {
  const [filterPhase, setFilterPhase] = useState('All');
  const [viewMode, setViewMode] = useState('gantt');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const blank = { phase: 'Planning', title: '', startDate: '', endDate: '', deadline: '', isDeadlineFlagged: false, status: 'not-started', owner: 'Dev Team', notes: '' };
  const [form, setForm] = useState(blank);
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = filterPhase === 'All' ? items : items.filter(i => i.phase === filterPhase);

  const save = async () => {
    if (!form.title || !form.startDate || !form.endDate) return;
    if (editing) await api.put(`/api/roadmaps/${editing}`, form);
    else await api.post('/api/roadmaps', form);
    reload(); setShowModal(false);
  };
  const del = async (id) => { await api.del(`/api/roadmaps/${id}`); reload(); };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, title: item.title, startDate: item.startDate, endDate: item.endDate, deadline: item.deadline || '', isDeadlineFlagged: item.isDeadlineFlagged, status: item.status, owner: item.owner, notes: item.notes || '' }); setShowModal(true); };
  const openAdd = () => { setEditing(null); setForm(blank); setShowModal(true); };

  const fmt = (d) => { if (!d) return '—'; const dt = new Date(d); return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {['All', ...PHASES].map(p => <PhaseBtn key={p} phase={p} active={filterPhase === p} onClick={() => setFilterPhase(p)} />)}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* View toggle */}
          <div style={{ display: 'flex', background: CV.muted_bg, borderRadius: 8, padding: 3, gap: 2 }}>
            {[{ id: 'gantt', label: '▦ Gantt' }, { id: 'list', label: '☰ List' }].map(v => (
              <button
                key={v.id}
                onClick={() => setViewMode(v.id)}
                style={{ padding: '5px 12px', borderRadius: 6, border: 'none', background: viewMode === v.id ? CV.fg : 'transparent', color: viewMode === v.id ? CV.bg : CV.muted, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all .15s' }}
              >
                {v.label}
              </button>
            ))}
          </div>
          <Btn onClick={openAdd}>+ Add Milestone</Btn>
        </div>
      </div>

      {viewMode === 'gantt' ? (
        <GanttChart items={filtered} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PHASES.filter(p => filterPhase === 'All' || p === filterPhase).map(phase => {
            const group = filtered.filter(i => i.phase === phase);
            if (!group.length) return null;
            const pc = PHASE_COLORS[phase];
            return (
              <div key={phase} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
                  <span style={{ fontWeight: 700, fontSize: 13, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{phase}</span>
                  <span style={{ fontSize: 11, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>{group.length} milestone{group.length !== 1 ? 's' : ''}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {group.map(item => {
                    const sm = STATUS_META[item.status] || STATUS_META['not-started'];
                    return (
                      <div key={item._id} style={{ background: CV.bg, border: `1px solid ${CV.border}`, borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                        <div style={{ width: 9, height: 9, borderRadius: '50%', background: sm.dot, marginTop: 5, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, fontSize: 14, fontFamily: "'DM Sans', sans-serif", color: CV.fg }}>{item.title}</span>
                            <Badge meta={sm} />
                            {item.isDeadlineFlagged && <span style={{ fontSize: 11, background: '#fee2e2', color: '#b91c1c', padding: '2px 8px', borderRadius: 99, fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>🚨 DEADLINE {fmt(item.deadline)}</span>}
                          </div>
                          <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                            <span style={{ fontSize: 12, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>📅 {fmt(item.startDate)} → {fmt(item.endDate)}</span>
                            {item.owner && <span style={{ fontSize: 12, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>👤 {item.owner}</span>}
                          </div>
                          {item.notes && <p style={{ margin: '6px 0 0', fontSize: 12, color: CV.muted, fontFamily: "'DM Sans', sans-serif" }}>{item.notes}</p>}
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <Btn variant="ghost" onClick={() => openEdit(item)}>✎</Btn>
                          <Btn variant="ghost" onClick={() => del(item._id)} style={{ color: '#fca5a5' }}>✕</Btn>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Milestone' : 'Add Milestone'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Title</label><Inp value={form.title} onChange={f('title')} placeholder="Milestone name" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Sel value={form.phase} onChange={f('phase')} options={PHASES} /></div>
            <div><label style={lbl}>Owner</label><Sel value={form.owner} onChange={f('owner')} options={['Founders', 'Dev Team', 'Support']} /></div>
            <div><label style={lbl}>Start Date</label><Inp type="date" value={form.startDate} onChange={f('startDate')} placeholder="" /></div>
            <div><label style={lbl}>End Date</label><Inp type="date" value={form.endDate} onChange={f('endDate')} placeholder="" /></div>
            <div><label style={lbl}>Status</label><Sel value={form.status} onChange={f('status')} options={ROADMAP_STATUSES.map(s => ({ v: s, l: STATUS_META[s].label }))} /></div>
            <div>
              <label style={lbl}>Deadline (optional)</label>
              <Inp type="date" value={form.deadline} onChange={f('deadline')} placeholder="" />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: '#374151', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.isDeadlineFlagged} onChange={e => setForm(p => ({ ...p, isDeadlineFlagged: e.target.checked }))} />
                Flag as hard deadline 🚨
              </label>
            </div>
          </div>
          <div><label style={lbl}>Notes</label><Txta value={form.notes} onChange={f('notes')} placeholder="Any notes about this milestone..." /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── FEATURES TAB ─────────────────────────────────────────────────────────────
function FeaturesTab({ items, reload }) {
  const [fp, setFp] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const blank = { phase: 'Development', name: '', priority: 'high', status: 'upcoming', notes: '' };
  const [form, setForm] = useState(blank);
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = fp === 'All' ? items : items.filter(i => i.phase === fp);

  const save = async () => {
    if (!form.name) return;
    if (editing) await api.put(`/api/features/${editing}`, form);
    else await api.post('/api/features', form);
    reload(); setShowModal(false);
  };
  const del = async (id) => { await api.del(`/api/features/${id}`); reload(); };
  const cycleStatus = async (item) => {
    const order = ['upcoming', 'active', 'done'];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    await api.put(`/api/features/${item._id}`, { ...item, status: next });
    reload();
  };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, name: item.name, priority: item.priority, status: item.status, notes: item.notes }); setShowModal(true); };
  const openAdd = () => { setEditing(null); setForm(blank); setShowModal(true); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['All', ...PHASES].map(p => <PhaseBtn key={p} phase={p} active={fp === p} onClick={() => setFp(p)} />)}
        </div>
        <Btn onClick={openAdd}>+ Add Feature</Btn>
      </div>
      {PHASES.filter(p => fp === 'All' || p === fp).map(phase => {
        const group = filtered.filter(i => i.phase === phase);
        if (!group.length) return null;
        const pc = PHASE_COLORS[phase];
        return (
          <div key={phase} style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
              <span style={{ fontWeight: 700, fontSize: 13, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{phase}</span>
              <span style={{ fontSize: 11, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>{group.filter(i => i.status === 'done').length}/{group.length} done</span>
            </div>
            {group.map(item => {
              const sm = STATUS_META[item.status] || STATUS_META.upcoming;
              const pm = PRIORITY_META[item.priority] || PRIORITY_META.medium;
              return (
                <div key={item._id} style={{ background: CV.bg, border: `1px solid ${CV.border}`, borderRadius: 10, padding: '11px 16px', marginBottom: 5, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <button onClick={() => cycleStatus(item)} style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${pc.border}`, background: item.status === 'done' ? pc.border : 'transparent', cursor: 'pointer', flexShrink: 0, marginTop: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s' }}>
                    {item.status === 'done' && <span style={{ color: '#fff', fontSize: 9, fontWeight: 900 }}>✓</span>}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: 13, fontFamily: "'DM Sans', sans-serif", textDecoration: item.status === 'done' ? 'line-through' : 'none', color: item.status === 'done' ? CV.muted : CV.fg }}>{item.name}</span>
                      <Badge meta={pm} /><Badge meta={sm} />
                    </div>
                    {item.notes && <p style={{ margin: '4px 0 0', fontSize: 12, color: CV.muted }}>{item.notes}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Btn variant="ghost" onClick={() => openEdit(item)}>✎</Btn>
                    <Btn variant="ghost" onClick={() => del(item._id)} style={{ color: '#fca5a5' }}>✕</Btn>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
      {showModal && (
        <Modal title={editing ? 'Edit Feature' : 'Add Feature'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Feature Name</label><Inp value={form.name} onChange={f('name')} placeholder="Feature description" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Sel value={form.phase} onChange={f('phase')} options={PHASES} /></div>
            <div><label style={lbl}>Priority</label><Sel value={form.priority} onChange={f('priority')} options={['critical', 'high', 'medium', 'low']} /></div>
            <div><label style={lbl}>Status</label><Sel value={form.status} onChange={f('status')} options={['upcoming', 'active', 'done']} /></div>
          </div>
          <div><label style={lbl}>Notes</label><Txta value={form.notes} onChange={f('notes')} placeholder="Implementation notes..." /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TASKS TAB ────────────────────────────────────────────────────────────────
function TasksTab({ items, reload }) {
  const [fp, setFp] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const blank = { phase: 'Development', title: '', assignee: 'Dev Team', priority: 'high', status: 'upcoming' };
  const [form, setForm] = useState(blank);
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = fp === 'All' ? items : items.filter(i => i.phase === fp);

  const save = async () => {
    if (!form.title) return;
    if (editing) await api.put(`/api/tasks/${editing}`, form);
    else await api.post('/api/tasks', form);
    reload(); setShowModal(false);
  };
  const del = async (id) => { await api.del(`/api/tasks/${id}`); reload(); };
  const toggle = async (item) => {
    const order = ['upcoming', 'active', 'done'];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    await api.put(`/api/tasks/${item._id}`, { ...item, status: next });
    reload();
  };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, title: item.title, assignee: item.assignee, priority: item.priority, status: item.status }); setShowModal(true); };
  const openAdd = () => { setEditing(null); setForm(blank); setShowModal(true); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['All', ...PHASES].map(p => <PhaseBtn key={p} phase={p} active={fp === p} onClick={() => setFp(p)} />)}
        </div>
        <Btn onClick={openAdd}>+ Add Task</Btn>
      </div>
      {PHASES.filter(p => fp === 'All' || p === fp).map(phase => {
        const group = filtered.filter(i => i.phase === phase);
        if (!group.length) return null;
        const pc = PHASE_COLORS[phase];
        const done = group.filter(t => t.status === 'done').length;
        return (
          <div key={phase} style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
              <span style={{ fontWeight: 700, fontSize: 13, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{phase}</span>
              <div style={{ flex: 1, height: 3, background: CV.muted_bg, borderRadius: 99, maxWidth: 100 }}>
                <div style={{ height: '100%', width: `${group.length ? (done / group.length) * 100 : 0}%`, background: pc.border, borderRadius: 99, transition: 'width .3s' }} />
              </div>
              <span style={{ fontSize: 11, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>{done}/{group.length}</span>
            </div>
            {group.map(item => {
              const pm = PRIORITY_META[item.priority] || PRIORITY_META.medium;
              const ac = ASSIGNEE_COLORS[item.assignee] || '#9ca3af';
              const isDone = item.status === 'done';
              const isActive = item.status === 'active';
              return (
                <div key={item._id} style={{ background: isDone ? CV.muted_bg : CV.bg, border: `1px solid ${CV.border}`, borderRadius: 9, padding: '9px 14px', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 12, transition: 'opacity .15s', opacity: isDone ? 0.7 : 1 }}>
                  <button onClick={() => toggle(item)} style={{ width: 17, height: 17, borderRadius: '50%', flexShrink: 0, border: `2px solid ${isDone ? '#22c55e' : isActive ? '#3b82f6' : CV.muted}`, background: isDone ? '#22c55e' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s' }}>
                    {isDone && <span style={{ color: '#fff', fontSize: 9, fontWeight: 900 }}>✓</span>}
                    {isActive && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#3b82f6', display: 'block' }} />}
                  </button>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 500, textDecoration: isDone ? 'line-through' : 'none', color: isDone ? CV.muted : CV.fg, fontFamily: "'DM Sans', sans-serif" }}>{item.title}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: ac, background: ac + '18', padding: '2px 8px', borderRadius: 99, fontFamily: "'DM Mono', monospace" }}>{item.assignee}</span>
                  <Badge meta={pm} />
                  <Btn variant="ghost" onClick={() => openEdit(item)} style={{ fontSize: 12, padding: '4px 8px' }}>✎</Btn>
                  <Btn variant="ghost" onClick={() => del(item._id)} style={{ fontSize: 12, padding: '4px 8px', color: '#fca5a5' }}>✕</Btn>
                </div>
              );
            })}
          </div>
        );
      })}
      {showModal && (
        <Modal title={editing ? 'Edit Task' : 'Add Task'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Task Title</label><Inp value={form.title} onChange={f('title')} placeholder="What needs to be done?" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Sel value={form.phase} onChange={f('phase')} options={PHASES} /></div>
            <div><label style={lbl}>Assignee</label><Sel value={form.assignee} onChange={f('assignee')} options={['Founders', 'Dev Team', 'Support']} /></div>
            <div><label style={lbl}>Priority</label><Sel value={form.priority} onChange={f('priority')} options={['critical', 'high', 'medium', 'low']} /></div>
            <div><label style={lbl}>Status</label><Sel value={form.status} onChange={f('status')} options={['upcoming', 'active', 'done']} /></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── DOCS TAB ─────────────────────────────────────────────────────────────────

// Doc Library config
const DOC_CATEGORIES = [
  { name: 'Product',             icon: '📦', color: '#6366f1', desc: 'Requirements, research, and strategy' },
  { name: 'Technical',           icon: '⚙️',  color: '#22c55e', desc: 'Architecture, APIs, and dev docs' },
  { name: 'Business',            icon: '💼', color: '#f59e0b', desc: 'Pitch, financials, and applications' },
  { name: 'Go-To-Market',        icon: '🚀', color: '#ec4899', desc: 'ICP, playbooks, and onboarding' },
  { name: 'People & Ops',        icon: '👥', color: '#8b5cf6', desc: 'Hiring, norms, and agreements' },
  { name: 'Legal & Compliance',  icon: '⚖️',  color: '#ef4444', desc: 'Contracts, policies, and compliance' },
];
const DOC_AUDIENCES = ['Team', 'Investors', 'Schools', 'Accelerators', 'Hires'];
const DOC_PRIORITIES = ['Must Have', 'Important', 'Nice to Have'];
const DOC_STATUSES   = ['Not Started', 'In Progress', 'In Review', 'Done'];
const DOC_PRIORITY_META = {
  'Must Have':     { bg: '#fee2e2', text: '#b91c1c' },
  'Important':     { bg: '#ffedd5', text: '#c2410c' },
  'Nice to Have':  { bg: '#f3f4f6', text: '#4b5563' },
};
const DOC_STATUS_META = {
  'Not Started': { bg: '#f3f4f6', text: '#6b7280', dot: '#9ca3af' },
  'In Progress': { bg: '#dbeafe', text: '#1d4ed8', dot: '#3b82f6' },
  'In Review':   { bg: '#fef9c3', text: '#854d0e', dot: '#eab308' },
  'Done':        { bg: '#dcfce7', text: '#15803d', dot: '#22c55e' },
};

function DocLibraryPanel({ items, reload }) {
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priFilter, setPriFilter] = useState('All');
  const [viewItem, setViewItem]   = useState(null);
  const [editItem, setEditItem]   = useState(null);
  const [seeding, setSeeding]     = useState(false);

  // Auto-seed on first load (only when items array is empty, once)
  const hasSeededRef = React.useRef(false);
  useEffect(() => {
    if (items && items.length === 0 && !seeding && !hasSeededRef.current) {
      hasSeededRef.current = true;
      setSeeding(true);
      api.post('/api/docs-library/seed', {})
        .then(() => reload())
        .catch(() => {})
        .finally(() => setSeeding(false));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = items.filter(i =>
    (catFilter    === 'All' || i.category === catFilter) &&
    (statusFilter === 'All' || i.status   === statusFilter) &&
    (priFilter    === 'All' || i.priority === priFilter)
  );

  // Progress stats
  const total     = items.length;
  const done      = items.filter(i => i.status === 'Done').length;
  const inProg    = items.filter(i => i.status === 'In Progress').length;
  const notStart  = items.filter(i => i.status === 'Not Started').length;
  const mustHaveDone = items.filter(i => i.priority === 'Must Have' && i.status === 'Done').length;
  const mustHaveTotal = items.filter(i => i.priority === 'Must Have').length;

  const catInfo = (name) => DOC_CATEGORIES.find(c => c.name === name) || { icon: '📄', color: '#6b7280' };

  const blankForm = () => ({
    category: 'Product', title: '', subtitle: '', audiences: [], priority: 'Important',
    status: 'Not Started', url: '', owner: '', dueDate: '', outline: [], isPrebuilt: false, notes: '',
  });

  const saveDoc = async (form, id) => {
    if (id) await api.put(`/api/docs-library/${id}`, form);
    else    await api.post('/api/docs-library', form);
    reload(); setEditItem(null); setViewItem(null);
  };
  const delDoc = async (id) => { await api.del(`/api/docs-library/${id}`); reload(); };
  const updateStatus = async (item, status) => {
    await api.put(`/api/docs-library/${item._id}`, { ...item, status });
    reload();
  };

  const filterBtnStyle = (active) => ({
    padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 600,
    border: active ? 'none' : `1px solid ${CV.border}`,
    background: active ? 'hsl(var(--primary))' : 'transparent',
    color: active ? 'hsl(var(--primary-foreground))' : CV.muted,
    cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all .15s',
  });

  if (seeding) return <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>Seeding document library…</div>;

  return (
    <div>
      {/* Progress summary */}
      {total > 0 && (
        <div style={{ background: CV.muted_bg, border: `1px solid ${CV.border}`, borderRadius: 10, padding: '14px 18px', marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: CV.fg, fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.06em' }}>Overall Progress</span>
              <span style={{ fontSize: 11, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>{done}/{total}</span>
            </div>
            <div style={{ height: 5, background: CV.border, borderRadius: 99 }}>
              <div style={{ height: '100%', width: `${total ? (done / total) * 100 : 0}%`, background: '#22c55e', borderRadius: 99, transition: 'width .4s' }} />
            </div>
          </div>
          {[
            { label: 'Must-Haves Done', value: `${mustHaveDone}/${mustHaveTotal}`, color: '#ef4444' },
            { label: 'In Progress',     value: inProg,   color: '#3b82f6' },
            { label: 'Not Started',     value: notStart, color: CV.muted },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: s.color, fontFamily: "'DM Sans', sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: 10, color: CV.muted, fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters + Add button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Category filter */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: '#9ca3af', fontFamily: "'DM Mono', monospace", fontWeight: 700, textTransform: 'uppercase', marginRight: 2 }}>CAT</span>
            {['All', ...DOC_CATEGORIES.map(c => c.name)].map(c => (
              <button key={c} onClick={() => setCatFilter(c)} style={filterBtnStyle(catFilter === c)}>
                {c === 'All' ? 'All' : `${catInfo(c).icon} ${c}`}
              </button>
            ))}
          </div>
          {/* Status filter */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: '#9ca3af', fontFamily: "'DM Mono', monospace", fontWeight: 700, textTransform: 'uppercase', marginRight: 2 }}>STATUS</span>
            {['All', ...DOC_STATUSES].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} style={filterBtnStyle(statusFilter === s)}>{s}</button>
            ))}
          </div>
          {/* Priority filter */}
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: '#9ca3af', fontFamily: "'DM Mono', monospace", fontWeight: 700, textTransform: 'uppercase', marginRight: 2 }}>PRI</span>
            {['All', ...DOC_PRIORITIES].map(p => (
              <button key={p} onClick={() => setPriFilter(p)} style={filterBtnStyle(priFilter === p)}>{p}</button>
            ))}
          </div>
        </div>
        <Btn onClick={() => setEditItem({ _new: true, ...blankForm() })}>+ Add Document</Btn>
      </div>

      {/* Grouped cards */}
      {DOC_CATEGORIES.filter(cat => catFilter === 'All' || cat.name === catFilter).map(cat => {
        const group = filtered.filter(i => i.category === cat.name);
        if (!group.length) return null;
        const groupAll = items.filter(i => i.category === cat.name);
        const catDone = groupAll.filter(i => i.status === 'Done').length;
        return (
          <div key={cat.name} style={{ marginBottom: 28 }}>
            {/* Category header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, paddingBottom: 10, borderBottom: `2px solid ${cat.color}22` }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: cat.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{cat.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: cat.color, fontFamily: "'DM Sans', sans-serif" }}>{cat.name}</span>
                  <span style={{ fontSize: 11, color: CV.muted, fontFamily: "'DM Mono', monospace" }}>{groupAll.length} docs · {catDone} done</span>
                </div>
                <div style={{ fontSize: 11, color: CV.muted, marginTop: 2, fontFamily: "'DM Sans', sans-serif" }}>{cat.desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 72, height: 3, background: CV.border, borderRadius: 99 }}>
                  <div style={{ height: '100%', width: `${groupAll.length ? (catDone / groupAll.length) * 100 : 0}%`, background: cat.color, borderRadius: 99, transition: 'width .3s' }} />
                </div>
              </div>
            </div>

            {/* Cards grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
              {group.map(item => {
                const pm = DOC_PRIORITY_META[item.priority] || DOC_PRIORITY_META['Important'];
                const sm = DOC_STATUS_META[item.status]    || DOC_STATUS_META['Not Started'];
                return (
                  <div key={item._id} onClick={() => setViewItem(item)} style={{ background: CV.bg, border: `1px solid ${CV.border}`, borderRadius: 10, overflow: 'hidden', cursor: 'pointer', transition: 'all .15s', display: 'flex', flexDirection: 'column' }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,.12)'; e.currentTarget.style.borderColor = 'hsl(var(--primary)/0.4)'; }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = CV.border; }}
                  >
                    {/* Accent bar */}
                    <div style={{ height: 3, background: cat.color, flexShrink: 0 }} />
                    <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {/* Header row */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: CV.fg, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3 }}>{item.title}</div>
                          {item.subtitle && <div style={{ fontSize: 11, color: CV.muted, marginTop: 3, lineHeight: 1.4 }}>{item.subtitle}</div>}
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99, background: pm.bg, color: pm.text, fontFamily: "'DM Mono', monospace", whiteSpace: 'nowrap', flexShrink: 0 }}>{item.priority}</span>
                      </div>

                      {/* Audience tags */}
                      {item.audiences?.length > 0 && (
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {item.audiences.map(a => (
                            <span key={a} style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", background: CV.muted_bg, color: CV.fg, padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>{a}</span>
                          ))}
                        </div>
                      )}

                      {/* Footer: status dropdown + Open link */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: `1px solid ${CV.border}` }}>
                        <select
                          value={item.status}
                          onClick={e => e.stopPropagation()}
                          onChange={e => { e.stopPropagation(); updateStatus(item, e.target.value); }}
                          style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6, border: `1.5px solid ${sm.dot}44`, background: sm.bg, color: sm.text, cursor: 'pointer', fontFamily: "'DM Mono', monospace", outline: 'none' }}
                        >
                          {DOC_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {item.url && (
                          <a 
                            href={item.url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            onClick={e => e.stopPropagation()}
                            style={{ fontSize: 11, color: '#3b82f6', fontWeight: 600, fontFamily: "'DM Mono', monospace", textDecoration: 'none' }}
                          >
                            🔗 Open
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* VIEW MODAL */}
      {viewItem && !editItem && (
        <Modal title={viewItem.title} onClose={() => setViewItem(null)}>
          {(() => {
            const cat = catInfo(viewItem.category);
            const pm  = DOC_PRIORITY_META[viewItem.priority] || DOC_PRIORITY_META['Important'];
            const sm  = DOC_STATUS_META[viewItem.status]    || DOC_STATUS_META['Not Started'];
            return (
              <>
                {/* Metadata */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: cat.color, background: cat.color + '18', padding: '3px 10px', borderRadius: 6, fontFamily: "'DM Mono', monospace" }}>{cat.icon} {viewItem.category}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: pm.bg, color: pm.text, fontFamily: "'DM Mono', monospace" }}>{viewItem.priority}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: sm.bg, color: sm.text, fontFamily: "'DM Mono', monospace" }}>{viewItem.status}</span>
                </div>
                {viewItem.subtitle && <p style={{ margin: 0, fontSize: 13, color: CV.muted, lineHeight: 1.5 }}>{viewItem.subtitle}</p>}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {viewItem.audiences?.length > 0 && <div><span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: CV.muted, textTransform: 'uppercase' }}>Audiences</span><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>{viewItem.audiences.map(a => <span key={a} style={{ fontSize: 11, background: CV.muted_bg, color: CV.fg, padding: '1px 6px', borderRadius: 4, fontFamily: "'DM Mono', monospace" }}>{a}</span>)}</div></div>}
                  {viewItem.owner && <div><span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: CV.muted, textTransform: 'uppercase' }}>Owner</span><div style={{ fontSize: 13, color: CV.fg, marginTop: 4, fontFamily: "'DM Sans', sans-serif" }}>👤 {viewItem.owner}</div></div>}
                  {viewItem.dueDate && <div><span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: CV.muted, textTransform: 'uppercase' }}>Due</span><div style={{ fontSize: 13, color: CV.fg, marginTop: 4, fontFamily: "'DM Mono', monospace" }}>📅 {viewItem.dueDate}</div></div>}
                  {viewItem.url && <div><span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: CV.muted, textTransform: 'uppercase' }}>Link</span><a href={viewItem.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginTop: 4, fontSize: 12, color: '#3b82f6', fontFamily: "'DM Mono', monospace" }}>🔗 Open doc</a></div>}
                </div>
                {/* Outline */}
                {viewItem.outline?.length > 0 && (
                  <div style={{ borderTop: `1px solid ${CV.border}`, paddingTop: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: CV.fg, fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.06em' }}>Document Outline</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                      {viewItem.outline.map((sec, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 12px', background: CV.muted_bg, borderRadius: 8 }}>
                          <span style={{ fontWeight: 800, fontSize: 12, color: CV.muted, fontFamily: "'DM Mono', monospace", flexShrink: 0, minWidth: 20 }}>{i + 1}.</span>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13, color: CV.fg, fontFamily: "'DM Sans', sans-serif" }}>{sec.heading}</div>
                            {sec.description && <div style={{ fontSize: 12, color: CV.muted, marginTop: 2, lineHeight: 1.5 }}>{sec.description}</div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {viewItem.notes && <div><span style={{ fontSize: 10, fontFamily: "'DM Mono', monospace", color: CV.muted, textTransform: 'uppercase' }}>Notes</span><p style={{ margin: '6px 0 0', fontSize: 13, color: CV.fg, lineHeight: 1.5 }}>{viewItem.notes}</p></div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 12 }}>
                  <Btn variant="danger" onClick={() => { if (confirm('Delete this document?')) { delDoc(viewItem._id); setViewItem(null); } }}>Delete</Btn>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn variant="secondary" onClick={() => setViewItem(null)}>Close</Btn>
                    <Btn variant="secondary" onClick={() => setEditItem({ ...viewItem })}>Change Link</Btn>
                    {viewItem.url ? (
                      <a href={viewItem.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                        <Btn>Open Document</Btn>
                      </a>
                    ) : (
                      <Btn onClick={() => setEditItem({ ...viewItem })}>Add URL</Btn>
                    )}
                  </div>
                </div>
              </>
            );
          })()}
        </Modal>
      )}

      {/* EDIT / ADD MODAL */}
      {editItem && (
        <DocEditModal
          item={editItem}
          onClose={() => { setEditItem(null); }}
          onSave={saveDoc}
        />
      )}
    </div>
  );
}

function DocEditModal({ item, onClose, onSave }) {
  const isNew = !!item._new;
  const [form, setForm] = useState({
    category:   item.category   || 'Product',
    title:      item.title      || '',
    subtitle:   item.subtitle   || '',
    audiences:  item.audiences  || [],
    priority:   item.priority   || 'Important',
    status:     item.status     || 'Not Started',
    url:        item.url        || '',
    owner:      item.owner      || '',
    dueDate:    item.dueDate    || '',
    outline:    item.outline    ? [...item.outline] : [],
    isPrebuilt: item.isPrebuilt || false,
    notes:      item.notes      || '',
  });
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const toggleAudience = (a) => setForm(p => ({
    ...p, audiences: p.audiences.includes(a) ? p.audiences.filter(x => x !== a) : [...p.audiences, a],
  }));

  const save = async () => {
    if (!form.title) return;
    await onSave(form, isNew ? null : item._id);
  };

  return (
    <Modal title={isNew ? 'Add Document' : 'Manage Document Link'} onClose={onClose}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={lbl}>Title</label>
          <Inp value={form.title} onChange={f('title')} placeholder="Document title" />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={lbl}>URL (Google Doc, Notion, etc.)</label>
          <Inp value={form.url} onChange={f('url')} placeholder="https://docs.google.com/..." />
        </div>
        <div>
          <label style={lbl}>Status</label>
          <Sel value={form.status} onChange={f('status')} options={DOC_STATUSES} />
        </div>
        <div>
          <label style={lbl}>Priority</label>
          <Sel value={form.priority} onChange={f('priority')} options={DOC_PRIORITIES} />
        </div>
        <div>
          <label style={lbl}>Owner</label>
          <Inp value={form.owner} onChange={f('owner')} placeholder="Founders / Team" />
        </div>
        <div>
          <label style={lbl}>Due Date</label>
          <Inp type="date" value={form.dueDate} onChange={f('dueDate')} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={lbl}>Subtitle</label>
          <Inp value={form.subtitle} onChange={f('subtitle')} placeholder="One-line description" />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={lbl}>Audiences</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
          {DOC_AUDIENCES.map(a => {
            const active = form.audiences.includes(a);
            return (
              <button key={a} onClick={() => toggleAudience(a)} style={{ padding: '4px 12px', borderRadius: 99, fontSize: 12, fontWeight: 600, border: active ? 'none' : `1px solid ${CV.border}`, background: active ? 'hsl(var(--primary))' : 'transparent', color: active ? 'hsl(var(--primary-foreground))' : CV.muted, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all .15s' }}>{a}</button>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={lbl}>Notes</label>
        <Txta value={form.notes} onChange={f('notes')} placeholder="Any additional notes..." />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn onClick={save}>Save Changes</Btn>
      </div>
    </Modal>
  );
}

// ── Quick Links (original DocsTab, preserved exactly) ─────────────────────────
function QuickLinksPanel({ items, reload }) {
  const [fp, setFp]           = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const blank = { phase: 'Planning', title: '', url: '', status: 'draft', notes: '' };
  const [form, setForm] = useState(blank);
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const filtered = fp === 'All' ? items : items.filter(i => i.phase === fp);

  const save = async () => {
    if (!form.title) return;
    if (editing) await api.put(`/api/docs/${editing}`, form);
    else         await api.post('/api/docs', form);
    reload(); setShowModal(false);
  };
  const del = async (id) => { await api.del(`/api/docs/${id}`); reload(); };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, title: item.title, url: item.url, status: item.status, notes: item.notes }); setShowModal(true); };
  const openAdd  = () => { setEditing(null); setForm(blank); setShowModal(true); };
  const DOC_ICONS = { Planning: '📋', Development: '⚙️', Deployment: '🚀', Marketing: '📣' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['All', ...PHASES].map(p => <PhaseBtn key={p} phase={p} active={fp === p} onClick={() => setFp(p)} />)}
        </div>
        <Btn onClick={openAdd}>+ Add Link</Btn>
      </div>
      {PHASES.filter(p => fp === 'All' || p === fp).map(phase => {
        const group = filtered.filter(i => i.phase === phase);
        if (!group.length) return null;
        const pc = PHASE_COLORS[phase];
        return (
          <div key={phase} style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
              <span style={{ fontWeight: 700, fontSize: 13, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{DOC_ICONS[phase]} {phase}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {group.map(item => {
                const sm = STATUS_META[item.status] || STATUS_META.draft;
                return (
                  <div key={item._id} style={{ background: CV.bg, border: `1px solid ${CV.border}`, borderRadius: 10, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: CV.fg, flex: 1 }}>{item.title}</span>
                      <Badge meta={sm} />
                    </div>
                    {item.notes && <p style={{ margin: 0, fontSize: 12, color: CV.muted, lineHeight: 1.4 }}>{item.notes}</p>}
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 'auto' }}>
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#3b82f6', background: '#eff6ff', padding: '3px 10px', borderRadius: 6, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: "'DM Mono', monospace" }}>🔗 Open doc</a>
                      ) : (
                        <span style={{ fontSize: 12, color: '#d1d5db', fontFamily: "'DM Mono', monospace", flex: 1 }}>No link yet</span>
                      )}
                      <Btn variant="ghost" onClick={() => openEdit(item)} style={{ padding: '4px 8px', fontSize: 12 }}>✎</Btn>
                      <Btn variant="ghost" onClick={() => del(item._id)} style={{ padding: '4px 8px', fontSize: 12, color: '#fca5a5' }}>✕</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {showModal && (
        <Modal title={editing ? 'Edit Link' : 'Add Link'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Title</label><Inp value={form.title} onChange={f('title')} placeholder="Document name" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Sel value={form.phase} onChange={f('phase')} options={PHASES} /></div>
            <div><label style={lbl}>Status</label><Sel value={form.status} onChange={f('status')} options={['draft', 'active', 'archived']} /></div>
          </div>
          <div><label style={lbl}>URL (Notion, Figma, Google Doc…)</label><Inp value={form.url} onChange={f('url')} placeholder="https://..." /></div>
          <div><label style={lbl}>Notes</label><Txta value={form.notes} onChange={f('notes')} placeholder="What's in this document?" /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

function DocsTab({ items, docLibrary, reload }) {
  const [segment, setSegment] = useState('library');
  return (
    <div>
      {/* Segmented control */}
      <div style={{ display: 'flex', background: CV.muted_bg, borderRadius: 10, padding: 4, gap: 2, width: 'fit-content', marginBottom: 22 }}>
        {[{ id: 'library', label: '📚 Document Library' }, { id: 'links', label: '🔗 Quick Links' }].map(s => (
          <button key={s.id} onClick={() => setSegment(s.id)}
            style={{ padding: '6px 18px', borderRadius: 8, border: 'none', background: segment === s.id ? CV.fg : 'transparent', color: segment === s.id ? CV.bg : CV.muted, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all .15s' }}
          >{s.label}</button>
        ))}
      </div>
      {segment === 'library' && <DocLibraryPanel items={docLibrary} reload={reload} />}
      {segment === 'links'   && <QuickLinksPanel items={items} reload={reload} />}
    </div>
  );
}


// ─── DECISIONS TAB ────────────────────────────────────────────────────────────
function DecisionsTab({ items, reload }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const blank = { date: new Date().toISOString().split('T')[0], title: '', context: '', decision: '', owner: 'Founders' };
  const [form, setForm] = useState(blank);
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.title || !form.decision) return;
    if (editing) await api.put(`/api/decisions/${editing}`, form);
    else await api.post('/api/decisions', form);
    reload(); setShowModal(false);
  };
  const del = async (id) => { await api.del(`/api/decisions/${id}`); reload(); };
  const openEdit = (item) => { setEditing(item._id); setForm({ date: item.date, title: item.title, context: item.context, decision: item.decision, owner: item.owner }); setShowModal(true); };
  const openAdd = () => { setEditing(null); setForm(blank); setShowModal(true); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <p style={{ margin: 0, fontSize: 13, color: CV.muted }}>Log key decisions so the team never re-debates settled questions.</p>
        <Btn onClick={openAdd}>+ Log Decision</Btn>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[...items].reverse().map((item) => {
          const isOpen = expanded === item._id;
          const ac = ASSIGNEE_COLORS[item.owner] || '#9ca3af';
          return (
            <div key={item._id} style={{ background: CV.bg, border: `1px solid ${CV.border}`, borderRadius: 10, overflow: 'hidden' }}>
              <div onClick={() => setExpanded(isOpen ? null : item._id)} style={{ padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: 'hsl(var(--primary)/0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: 'hsl(var(--primary))', fontFamily: "'DM Mono', monospace", flexShrink: 0, letterSpacing: '0.05em' }}>ADR</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: CV.fg, fontFamily: "'DM Sans', sans-serif" }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: CV.muted, fontFamily: "'DM Mono', monospace", marginTop: 2 }}>{item.date}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: ac, background: ac + '18', padding: '2px 8px', borderRadius: 99, fontFamily: "'DM Mono', monospace" }}>{item.owner}</span>
                <span style={{ color: CV.muted, fontSize: 11 }}>{isOpen ? '▲' : '▼'}</span>
              </div>
              {isOpen && (
                <div style={{ padding: '0 16px 16px', borderTop: `1px solid ${CV.border}` }}>
                  <div style={{ paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {item.context && <div><span style={{ fontSize: 10, fontWeight: 700, color: CV.muted, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'DM Mono', monospace" }}>Context</span><p style={{ margin: '4px 0 0', fontSize: 13, color: CV.fg, lineHeight: 1.6 }}>{item.context}</p></div>}
                    <div><span style={{ fontSize: 10, fontWeight: 700, color: CV.muted, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'DM Mono', monospace" }}>Decision</span><p style={{ margin: '4px 0 0', fontSize: 13, color: CV.fg, fontWeight: 500, lineHeight: 1.6 }}>{item.decision}</p></div>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <Btn variant="secondary" onClick={() => openEdit(item)}>Edit</Btn>
                      <Btn variant="danger" onClick={() => del(item._id)}>Delete</Btn>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {showModal && (
        <Modal title={editing ? 'Edit Decision' : 'Log Decision'} onClose={() => setShowModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Date</label><Inp type="date" value={form.date} onChange={f('date')} /></div>
            <div><label style={lbl}>Owner</label><Sel value={form.owner} onChange={f('owner')} options={['Founders', 'Dev Team', 'Support']} /></div>
          </div>
          <div><label style={lbl}>Title</label><Inp value={form.title} onChange={f('title')} placeholder="Short title for this decision" /></div>
          <div><label style={lbl}>Context</label><Txta value={form.context} onChange={f('context')} placeholder="Why was this decision needed?" /></div>
          <div><label style={lbl}>Decision</label><Txta value={form.decision} onChange={f('decision')} placeholder="What was decided?" /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save}>Save</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [tab, setTab] = useState('roadmap');
  const [data, setData] = useState({ roadmap: [], features: [], tasks: [], docs: [], decisions: [], docLibrary: [] });
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    const [roadmap, features, tasks, docs, decisions, docLibrary] = await Promise.all([
      api.get('/api/roadmaps'),
      api.get('/api/features'),
      api.get('/api/tasks'),
      api.get('/api/docs'),
      api.get('/api/decisions'),
      api.get('/api/docs-library'),
    ]);
    setData({ roadmap, features, tasks, docs, decisions, docLibrary });
    if (showSpinner) setLoading(false);
  }, []);

  useEffect(() => { load(true); }, [load]);

  const seedDB = async () => {
    if (!confirm('This will replace ALL existing data with default seed data. Continue?')) return;
    setSeeding(true);
    await api.post('/api/seed', {});
    await load(true);
    setSeeding(false);
    setSeedDone(true);
    setTimeout(() => setSeedDone(false), 3000);
  };

  const reload = useCallback(() => load(false), [load]);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar activeTab={tab} setActiveTab={setTab} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header activeTab={tab} data={data} />
        
        <main className="flex-1 overflow-y-auto">
          <div className="w-full h-full p-6 flex flex-col">

            {loading ? <Spinner /> : (
              <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden p-6 flex-1">
                {tab === 'roadmap'   && <RoadmapTab   items={data.roadmap}    reload={reload} />}
                {tab === 'features'  && <FeaturesTab  items={data.features}   reload={reload} />}
                {tab === 'tasks'     && <TasksTab     items={data.tasks}      reload={reload} />}
                {tab === 'docs'      && <DocsTab      items={data.docs} docLibrary={data.docLibrary} reload={reload} />}
                {tab === 'decisions' && <DecisionsTab items={data.decisions}  reload={reload} />}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

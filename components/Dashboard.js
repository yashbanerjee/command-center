'use client';
import { useState, useEffect, useCallback } from 'react';

// ── Constants ─────────────────────────────────────────────────────────────────
const PHASES = ['Planning', 'Development', 'Deployment', 'Marketing'];

const PHASE_COLORS = {
  Planning:    { bg: '#f0f4ff', border: '#6366f1', text: '#4338ca', dot: '#6366f1', light: '#e0e7ff' },
  Development: { bg: '#f0fdf4', border: '#22c55e', text: '#15803d', dot: '#22c55e', light: '#dcfce7' },
  Deployment:  { bg: '#fff7ed', border: '#f97316', text: '#c2410c', dot: '#f97316', light: '#ffedd5' },
  Marketing:   { bg: '#fdf4ff', border: '#a855f7', text: '#7e22ce', dot: '#a855f7', light: '#f3e8ff' },
};

const ROADMAP_STATUS = {
  'not-started': { bg: '#f3f4f6', text: '#4b5563',  label: 'Not Started', bar: '#d1d5db' },
  'on-track':    { bg: '#dcfce7', text: '#15803d',  label: 'On Track',    bar: '#22c55e' },
  'at-risk':     { bg: '#fef9c3', text: '#854d0e',  label: 'At Risk',     bar: '#eab308' },
  'off-track':   { bg: '#fee2e2', text: '#b91c1c',  label: 'Off Track',   bar: '#ef4444' },
  'completed':   { bg: '#dbeafe', text: '#1d4ed8',  label: 'Completed',   bar: '#3b82f6' },
};

const STATUS_COLORS = {
  done:     { bg: '#dcfce7', text: '#15803d', label: 'Done' },
  active:   { bg: '#dbeafe', text: '#1d4ed8', label: 'Active' },
  upcoming: { bg: '#f3f4f6', text: '#4b5563', label: 'Upcoming' },
  draft:    { bg: '#fef9c3', text: '#854d0e', label: 'Draft' },
  archived: { bg: '#f3f4f6', text: '#9ca3af', label: 'Archived' },
};

const PRIORITY_COLORS = {
  critical: { bg: '#fee2e2', text: '#b91c1c', label: 'Critical' },
  high:     { bg: '#ffedd5', text: '#c2410c', label: 'High' },
  medium:   { bg: '#fef9c3', text: '#854d0e', label: 'Medium' },
  low:      { bg: '#f0fdf4', text: '#15803d', label: 'Low' },
};

const ASSIGNEE_COLORS = {
  'Founders':  '#818cf8',
  'Dev Team':  '#34d399',
  'Support':   '#fb923c',
};

const TABS = ['Roadmap', 'Features', 'Tasks', 'Docs', 'Decisions'];

// ── API helpers ───────────────────────────────────────────────────────────────
async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ── Small UI primitives ───────────────────────────────────────────────────────
const lbl = {
  display: 'block', fontSize: 11, fontWeight: 700, color: '#6b7280',
  marginBottom: 4, fontFamily: "'DM Mono', monospace",
  textTransform: 'uppercase', letterSpacing: '0.06em',
};

function Badge({ color, label }) {
  return (
    <span style={{
      background: color.bg, color: color.text,
      fontSize: 11, fontWeight: 700, padding: '2px 8px',
      borderRadius: 99, whiteSpace: 'nowrap', letterSpacing: '0.03em',
      fontFamily: "'DM Mono', monospace",
    }}>{label}</span>
  );
}

function Select({ value, onChange, options, style = {} }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={{
      border: '1.5px solid #e5e7eb', borderRadius: 7, padding: '7px 10px',
      fontSize: 13, background: '#fff', color: '#111', outline: 'none',
      fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', width: '100%', ...style,
    }}>
      {options.map(o => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  );
}

function Input({ value, onChange, placeholder, type = 'text', style = {} }) {
  return (
    <input type={type} value={value ?? ''} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} style={{
        border: '1.5px solid #e5e7eb', borderRadius: 7, padding: '7px 12px',
        fontSize: 13, color: '#111', outline: 'none', background: '#fff',
        fontFamily: "'DM Sans', sans-serif", width: '100%', boxSizing: 'border-box', ...style,
      }}
    />
  );
}

function Textarea({ value, onChange, placeholder, rows = 2 }) {
  return (
    <textarea value={value ?? ''} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} rows={rows} style={{
        border: '1.5px solid #e5e7eb', borderRadius: 7, padding: '7px 12px',
        fontSize: 13, color: '#111', outline: 'none', background: '#fff',
        resize: 'vertical', fontFamily: "'DM Sans', sans-serif",
        width: '100%', boxSizing: 'border-box',
      }}
    />
  );
}

function Btn({ onClick, children, variant = 'primary', style = {}, disabled = false }) {
  const base = {
    border: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 13,
    fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: "'DM Sans', sans-serif", opacity: disabled ? 0.5 : 1,
    transition: 'all 0.15s', ...style,
  };
  if (variant === 'primary')   return <button onClick={onClick} disabled={disabled} style={{ ...base, background: '#111', color: '#fff' }}>{children}</button>;
  if (variant === 'ghost')     return <button onClick={onClick} disabled={disabled} style={{ ...base, background: 'transparent', color: '#6b7280', padding: '6px 10px' }}>{children}</button>;
  if (variant === 'danger')    return <button onClick={onClick} disabled={disabled} style={{ ...base, background: '#fee2e2', color: '#b91c1c' }}>{children}</button>;
  return <button onClick={onClick} disabled={disabled} style={{ ...base, background: '#f3f4f6', color: '#374151' }}>{children}</button>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }}>
      <div style={{
        background: '#fff', borderRadius: 14, width: '100%', maxWidth: 560,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflow: 'auto',
      }}>
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: '#fff' }}>
          <span style={{ fontWeight: 700, fontSize: 16, fontFamily: "'DM Sans', sans-serif" }}>{title}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#9ca3af', lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
      </div>
    </div>
  );
}

function PhaseFilter({ value, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {['All', ...PHASES].map(p => (
        <button key={p} onClick={() => onChange(p)} style={{
          padding: '6px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: 'pointer',
          border: value === p ? 'none' : '1.5px solid #e5e7eb',
          background: value === p ? '#111' : '#fff',
          color: value === p ? '#fff' : '#374151',
          fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s',
        }}>{p}</button>
      ))}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 60 }}>
      <div style={{
        width: 32, height: 32, borderRadius: '50%',
        border: '3px solid #e5e7eb', borderTopColor: '#6366f1',
        animation: 'spin 0.7s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── ROADMAP TAB ───────────────────────────────────────────────────────────────
function RoadmapTab({ items, setItems, loading }) {
  const [filterPhase, setFilterPhase] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const emptyForm = { phase: 'Planning', title: '', startDate: '', endDate: '', hasDeadline: false, deadline: '', status: 'not-started', owner: 'Dev Team', notes: '' };
  const [form, setForm] = useState(emptyForm);

  const filtered = filterPhase === 'All' ? items : items.filter(i => i.phase === filterPhase);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (item) => {
    setEditing(item._id);
    setForm({ phase: item.phase, title: item.title, startDate: item.startDate, endDate: item.endDate, hasDeadline: item.hasDeadline || false, deadline: item.deadline || '', status: item.status, owner: item.owner || '', notes: item.notes || '' });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.title.trim() || !form.startDate || !form.endDate) return;
    setSaving(true);
    try {
      if (editing) {
        const updated = await api('PUT', `/api/roadmap/${editing}`, form);
        setItems(items.map(i => i._id === editing ? updated : i));
      } else {
        const created = await api('POST', '/api/roadmap', form);
        setItems([...items, created]);
      }
      setShowModal(false);
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this milestone?')) return;
    await api('DELETE', `/api/roadmap/${id}`);
    setItems(items.filter(i => i._id !== id));
  };

  const updateStatus = async (item, status) => {
    const updated = await api('PUT', `/api/roadmap/${item._id}`, { ...item, status });
    setItems(items.map(i => i._id === item._id ? updated : i));
  };

  // Timeline bar calculations
  const allDates = items.flatMap(i => [new Date(i.startDate), new Date(i.endDate)]).filter(d => !isNaN(d));
  const minDate = allDates.length ? new Date(Math.min(...allDates)) : new Date();
  const maxDate = allDates.length ? new Date(Math.max(...allDates)) : new Date();
  const totalDays = Math.max((maxDate - minDate) / 86400000, 1);

  const pct = (dateStr) => {
    const d = new Date(dateStr);
    return Math.max(0, Math.min(100, ((d - minDate) / 86400000 / totalDays) * 100));
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : '';

  // Generate month markers
  const markers = [];
  const cur = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  while (cur <= maxDate) {
    markers.push({ label: cur.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }), pct: pct(cur.toISOString()) });
    cur.setMonth(cur.getMonth() + 1);
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <PhaseFilter value={filterPhase} onChange={setFilterPhase} />
        <Btn onClick={openAdd}>+ Add Milestone</Btn>
      </div>

      {/* Timeline */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 700 }}>
          {/* Month markers */}
          <div style={{ display: 'flex', marginLeft: 200, position: 'relative', height: 24, marginBottom: 8 }}>
            {markers.map((m, i) => (
              <div key={i} style={{ position: 'absolute', left: `${m.pct}%`, fontSize: 10, color: '#9ca3af', fontFamily: "'DM Mono', monospace", fontWeight: 600, transform: 'translateX(-50%)' }}>
                {m.label}
              </div>
            ))}
          </div>

          {/* Rows */}
          {filtered.length === 0 && <div style={{ padding: '32px', textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>No milestones yet. Add one above.</div>}
          {filtered.map(item => {
            const sc = PHASE_COLORS[item.phase];
            const stc = ROADMAP_STATUS[item.status] || ROADMAP_STATUS['not-started'];
            const left = pct(item.startDate);
            const right = pct(item.endDate);
            const width = Math.max(right - left, 1.5);
            const dlPct = item.hasDeadline && item.deadline ? pct(item.deadline) : null;

            return (
              <div key={item._id} style={{ display: 'flex', alignItems: 'center', marginBottom: 10, gap: 0 }}>
                {/* Label */}
                <div style={{ width: 200, paddingRight: 12, flexShrink: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#111', fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: sc.dot, flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.title}>{item.title}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 3, paddingLeft: 13 }}>
                    <Badge color={stc} label={stc.label} />
                  </div>
                </div>

                {/* Bar area */}
                <div style={{ flex: 1, position: 'relative', height: 36 }}>
                  {/* Grid lines */}
                  {markers.map((m, i) => (
                    <div key={i} style={{ position: 'absolute', left: `${m.pct}%`, top: 0, bottom: 0, width: 1, background: '#f3f4f6' }} />
                  ))}

                  {/* Bar */}
                  <div style={{
                    position: 'absolute', top: 8, height: 18,
                    left: `${left}%`, width: `${width}%`,
                    background: stc.bar, borderRadius: 4, opacity: 0.85,
                    minWidth: 4,
                  }} title={`${formatDate(item.startDate)} → ${formatDate(item.endDate)}`} />

                  {/* Deadline flag */}
                  {dlPct !== null && (
                    <div style={{ position: 'absolute', left: `${dlPct}%`, top: 2, bottom: 2, width: 2, background: '#ef4444', borderRadius: 1 }} title={`Deadline: ${formatDate(item.deadline)}`}>
                      <div style={{ position: 'absolute', top: -2, left: -4, fontSize: 9, color: '#ef4444', fontWeight: 800 }}>⚑</div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 2, paddingLeft: 8, flexShrink: 0 }}>
                  <select value={item.status} onChange={e => updateStatus(item, e.target.value)} style={{
                    border: '1px solid #e5e7eb', borderRadius: 6, padding: '3px 6px', fontSize: 11,
                    fontFamily: "'DM Mono', monospace", cursor: 'pointer', background: stc.bg, color: stc.text,
                  }}>
                    {Object.entries(ROADMAP_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                  <Btn variant="ghost" onClick={() => openEdit(item)} style={{ fontSize: 13 }}>✎</Btn>
                  <Btn variant="ghost" onClick={() => del(item._id)} style={{ fontSize: 13, color: '#fca5a5' }}>✕</Btn>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Milestone' : 'Add Milestone'} onClose={() => setShowModal(false)}>
          <div>
            <label style={lbl}>Title</label>
            <Input value={form.title} onChange={v => setForm({ ...form, title: v })} placeholder="Milestone name" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={lbl}>Phase</label>
              <Select value={form.phase} onChange={v => setForm({ ...form, phase: v })} options={PHASES} />
            </div>
            <div>
              <label style={lbl}>Owner</label>
              <Select value={form.owner} onChange={v => setForm({ ...form, owner: v })} options={['Founders', 'Dev Team', 'Support']} />
            </div>
            <div>
              <label style={lbl}>Start Date</label>
              <Input type="date" value={form.startDate} onChange={v => setForm({ ...form, startDate: v })} />
            </div>
            <div>
              <label style={lbl}>End Date</label>
              <Input type="date" value={form.endDate} onChange={v => setForm({ ...form, endDate: v })} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="checkbox" id="hasDeadline" checked={form.hasDeadline} onChange={e => setForm({ ...form, hasDeadline: e.target.checked })} style={{ width: 16, height: 16, cursor: 'pointer' }} />
            <label htmlFor="hasDeadline" style={{ fontSize: 13, fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', color: '#374151', fontWeight: 500 }}>
              Set a hard deadline <span style={{ color: '#ef4444' }}>⚑</span>
            </label>
          </div>
          {form.hasDeadline && (
            <div>
              <label style={lbl}>Deadline Date</label>
              <Input type="date" value={form.deadline} onChange={v => setForm({ ...form, deadline: v })} />
            </div>
          )}
          <div>
            <label style={lbl}>Status</label>
            <Select value={form.status} onChange={v => setForm({ ...form, status: v })} options={Object.entries(ROADMAP_STATUS).map(([k, v]) => ({ value: k, label: v.label }))} />
          </div>
          <div>
            <label style={lbl}>Notes</label>
            <Textarea value={form.notes} onChange={v => setForm({ ...form, notes: v })} placeholder="Any context or notes..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── FEATURES TAB ──────────────────────────────────────────────────────────────
function FeaturesTab({ items, setItems, loading }) {
  const [filterPhase, setFilterPhase] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const empty = { phase: 'Development', name: '', priority: 'high', status: 'upcoming', notes: '' };
  const [form, setForm] = useState(empty);

  const filtered = filterPhase === 'All' ? items : items.filter(i => i.phase === filterPhase);
  const grouped = PHASES.reduce((a, p) => { a[p] = filtered.filter(i => i.phase === p); return a; }, {});

  const openAdd = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, name: item.name, priority: item.priority, status: item.status, notes: item.notes || '' }); setShowModal(true); };

  const save = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const u = await api('PUT', `/api/features/${editing}`, form);
        setItems(items.map(i => i._id === editing ? u : i));
      } else {
        const c = await api('POST', '/api/features', form);
        setItems([...items, c]);
      }
      setShowModal(false);
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this feature?')) return;
    await api('DELETE', `/api/features/${id}`);
    setItems(items.filter(i => i._id !== id));
  };

  const cycleStatus = async (item) => {
    const order = ['upcoming', 'active', 'done'];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    const u = await api('PUT', `/api/features/${item._id}`, { ...item, status: next });
    setItems(items.map(i => i._id === item._id ? u : i));
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <PhaseFilter value={filterPhase} onChange={setFilterPhase} />
        <Btn onClick={openAdd}>+ Add Feature</Btn>
      </div>

      {PHASES.filter(p => filterPhase === 'All' || p === filterPhase).map(phase => {
        const group = grouped[phase];
        if (!group?.length) return null;
        const pc = PHASE_COLORS[phase];
        return (
          <div key={phase} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
              <span style={{ fontWeight: 700, fontSize: 14, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{phase}</span>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>{group.length} feature{group.length !== 1 ? 's' : ''}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {group.map(item => {
                const stc = STATUS_COLORS[item.status] || STATUS_COLORS.upcoming;
                const prc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.medium;
                return (
                  <div key={item._id} style={{ background: '#fff', border: '1.5px solid #f0f0f0', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <button onClick={() => cycleStatus(item)} style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${pc.border}`, background: item.status === 'done' ? pc.border : 'transparent', cursor: 'pointer', flexShrink: 0, marginTop: 1 }} title="Click to cycle status" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: 13, fontFamily: "'DM Sans', sans-serif", textDecoration: item.status === 'done' ? 'line-through' : 'none', color: item.status === 'done' ? '#9ca3af' : '#111' }}>{item.name}</span>
                        <Badge color={prc} label={prc.label} />
                        <Badge color={stc} label={stc.label} />
                      </div>
                      {item.notes && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#6b7280', fontFamily: "'DM Sans', sans-serif" }}>{item.notes}</p>}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Btn variant="ghost" onClick={() => openEdit(item)} style={{ fontSize: 13 }}>✎</Btn>
                      <Btn variant="ghost" onClick={() => del(item._id)} style={{ fontSize: 13, color: '#fca5a5' }}>✕</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {showModal && (
        <Modal title={editing ? 'Edit Feature' : 'Add Feature'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Feature Name</label><Input value={form.name} onChange={v => setForm({ ...form, name: v })} placeholder="Feature description" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Select value={form.phase} onChange={v => setForm({ ...form, phase: v })} options={PHASES} /></div>
            <div><label style={lbl}>Priority</label><Select value={form.priority} onChange={v => setForm({ ...form, priority: v })} options={['critical','high','medium','low']} /></div>
            <div><label style={lbl}>Status</label><Select value={form.status} onChange={v => setForm({ ...form, status: v })} options={['upcoming','active','done']} /></div>
          </div>
          <div><label style={lbl}>Notes</label><Textarea value={form.notes} onChange={v => setForm({ ...form, notes: v })} placeholder="Implementation notes, constraints..." /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── TASKS TAB ────────────────────────────────────────────────────────────────
function TasksTab({ items, setItems, loading }) {
  const [filterPhase, setFilterPhase] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const empty = { phase: 'Development', title: '', assignee: 'Dev Team', priority: 'high', status: 'upcoming' };
  const [form, setForm] = useState(empty);

  const filtered = filterPhase === 'All' ? items : items.filter(i => i.phase === filterPhase);
  const grouped = PHASES.reduce((a, p) => { a[p] = filtered.filter(i => i.phase === p); return a; }, {});

  const openAdd = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, title: item.title, assignee: item.assignee, priority: item.priority, status: item.status }); setShowModal(true); };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const u = await api('PUT', `/api/tasks/${editing}`, form);
        setItems(items.map(i => i._id === editing ? u : i));
      } else {
        const c = await api('POST', '/api/tasks', form);
        setItems([...items, c]);
      }
      setShowModal(false);
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this task?')) return;
    await api('DELETE', `/api/tasks/${id}`);
    setItems(items.filter(i => i._id !== id));
  };

  const toggle = async (item) => {
    const order = ['upcoming', 'active', 'done'];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    const u = await api('PUT', `/api/tasks/${item._id}`, { ...item, status: next });
    setItems(items.map(i => i._id === item._id ? u : i));
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <PhaseFilter value={filterPhase} onChange={setFilterPhase} />
        <Btn onClick={openAdd}>+ Add Task</Btn>
      </div>

      {PHASES.filter(p => filterPhase === 'All' || p === filterPhase).map(phase => {
        const group = grouped[phase];
        if (!group?.length) return null;
        const pc = PHASE_COLORS[phase];
        const done = group.filter(t => t.status === 'done').length;
        return (
          <div key={phase} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
              <span style={{ fontWeight: 700, fontSize: 14, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{phase}</span>
              <div style={{ flex: 1, height: 4, background: '#f3f4f6', borderRadius: 99, maxWidth: 120 }}>
                <div style={{ height: '100%', width: `${group.length ? (done / group.length) * 100 : 0}%`, background: pc.border, borderRadius: 99, transition: 'width 0.3s' }} />
              </div>
              <span style={{ fontSize: 12, color: '#9ca3af', fontFamily: "'DM Mono', monospace" }}>{done}/{group.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {group.map(item => {
                const prc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.medium;
                const ac = ASSIGNEE_COLORS[item.assignee] || '#9ca3af';
                return (
                  <div key={item._id} style={{ background: item.status === 'done' ? '#fafafa' : '#fff', border: '1.5px solid #f0f0f0', borderRadius: 9, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button onClick={() => toggle(item)} style={{ width: 18, height: 18, borderRadius: '50%', flexShrink: 0, border: `2px solid ${item.status === 'done' ? '#22c55e' : item.status === 'active' ? '#3b82f6' : '#d1d5db'}`, background: item.status === 'done' ? '#22c55e' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.status === 'done' && <span style={{ color: '#fff', fontSize: 10, fontWeight: 900 }}>✓</span>}
                      {item.status === 'active' && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3b82f6', display: 'block' }} />}
                    </button>
                    <span style={{ flex: 1, fontSize: 13, fontFamily: "'DM Sans', sans-serif", fontWeight: 500, textDecoration: item.status === 'done' ? 'line-through' : 'none', color: item.status === 'done' ? '#9ca3af' : '#111' }}>{item.title}</span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: ac, fontFamily: "'DM Mono', monospace", background: ac + '18', padding: '2px 8px', borderRadius: 99 }}>{item.assignee}</span>
                      <Badge color={prc} label={prc.label} />
                      <Btn variant="ghost" onClick={() => openEdit(item)} style={{ fontSize: 12 }}>✎</Btn>
                      <Btn variant="ghost" onClick={() => del(item._id)} style={{ fontSize: 12, color: '#fca5a5' }}>✕</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {showModal && (
        <Modal title={editing ? 'Edit Task' : 'Add Task'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Title</label><Input value={form.title} onChange={v => setForm({ ...form, title: v })} placeholder="What needs to be done?" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Select value={form.phase} onChange={v => setForm({ ...form, phase: v })} options={PHASES} /></div>
            <div><label style={lbl}>Assignee</label><Select value={form.assignee} onChange={v => setForm({ ...form, assignee: v })} options={['Founders', 'Dev Team', 'Support']} /></div>
            <div><label style={lbl}>Priority</label><Select value={form.priority} onChange={v => setForm({ ...form, priority: v })} options={['critical','high','medium','low']} /></div>
            <div><label style={lbl}>Status</label><Select value={form.status} onChange={v => setForm({ ...form, status: v })} options={['upcoming','active','done']} /></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── DOCS TAB ─────────────────────────────────────────────────────────────────
function DocsTab({ items, setItems, loading }) {
  const [filterPhase, setFilterPhase] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const empty = { phase: 'Planning', title: '', url: '', status: 'draft', notes: '' };
  const [form, setForm] = useState(empty);

  const filtered = filterPhase === 'All' ? items : items.filter(i => i.phase === filterPhase);
  const grouped = PHASES.reduce((a, p) => { a[p] = filtered.filter(i => i.phase === p); return a; }, {});

  const openAdd = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (item) => { setEditing(item._id); setForm({ phase: item.phase, title: item.title, url: item.url || '', status: item.status, notes: item.notes || '' }); setShowModal(true); };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const u = await api('PUT', `/api/docs/${editing}`, form);
        setItems(items.map(i => i._id === editing ? u : i));
      } else {
        const c = await api('POST', '/api/docs', form);
        setItems([...items, c]);
      }
      setShowModal(false);
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this document?')) return;
    await api('DELETE', `/api/docs/${id}`);
    setItems(items.filter(i => i._id !== id));
  };

  const DOC_ICONS = { Planning: '📋', Development: '⚙️', Deployment: '🚀', Marketing: '📣' };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <PhaseFilter value={filterPhase} onChange={setFilterPhase} />
        <Btn onClick={openAdd}>+ Add Doc</Btn>
      </div>

      {PHASES.filter(p => filterPhase === 'All' || p === filterPhase).map(phase => {
        const group = grouped[phase];
        if (!group?.length) return null;
        const pc = PHASE_COLORS[phase];
        return (
          <div key={phase} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: pc.border }} />
              <span style={{ fontWeight: 700, fontSize: 14, color: pc.text, fontFamily: "'DM Sans', sans-serif" }}>{DOC_ICONS[phase]} {phase}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {group.map(item => {
                const stc = STATUS_COLORS[item.status] || STATUS_COLORS.draft;
                return (
                  <div key={item._id} style={{ background: '#fff', border: '1.5px solid #f0f0f0', borderRadius: 10, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: '#111', flex: 1 }}>{item.title}</span>
                      <Badge color={stc} label={stc.label} />
                    </div>
                    {item.notes && <p style={{ margin: 0, fontSize: 12, color: '#6b7280', fontFamily: "'DM Sans', sans-serif", lineHeight: 1.4 }}>{item.notes}</p>}
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 'auto' }}>
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#3b82f6', textDecoration: 'none', fontFamily: "'DM Mono', monospace", background: '#eff6ff', padding: '3px 10px', borderRadius: 6, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>🔗 Open doc</a>
                      ) : (
                        <span style={{ fontSize: 12, color: '#d1d5db', fontFamily: "'DM Mono', monospace", flex: 1 }}>No link yet</span>
                      )}
                      <Btn variant="ghost" onClick={() => openEdit(item)} style={{ fontSize: 12, padding: '4px 8px' }}>✎</Btn>
                      <Btn variant="ghost" onClick={() => del(item._id)} style={{ fontSize: 12, padding: '4px 8px', color: '#fca5a5' }}>✕</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {showModal && (
        <Modal title={editing ? 'Edit Document' : 'Add Document'} onClose={() => setShowModal(false)}>
          <div><label style={lbl}>Document Title</label><Input value={form.title} onChange={v => setForm({ ...form, title: v })} placeholder="Document name" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={lbl}>Phase</label><Select value={form.phase} onChange={v => setForm({ ...form, phase: v })} options={PHASES} /></div>
            <div><label style={lbl}>Status</label><Select value={form.status} onChange={v => setForm({ ...form, status: v })} options={['draft','active','archived']} /></div>
          </div>
          <div><label style={lbl}>URL (Notion, Figma, Google Doc…)</label><Input value={form.url} onChange={v => setForm({ ...form, url: v })} placeholder="https://..." /></div>
          <div><label style={lbl}>Notes</label><Textarea value={form.notes} onChange={v => setForm({ ...form, notes: v })} placeholder="What's in this document?" /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── DECISIONS TAB ─────────────────────────────────────────────────────────────
function DecisionsTab({ items, setItems, loading }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().split('T')[0];
  const empty = { date: today, title: '', context: '', decision: '', owner: 'Founders' };
  const [form, setForm] = useState(empty);

  const openAdd = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (item) => { setEditing(item._id); setForm({ date: item.date, title: item.title, context: item.context || '', decision: item.decision, owner: item.owner }); setShowModal(true); };

  const save = async () => {
    if (!form.title.trim() || !form.decision.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        const u = await api('PUT', `/api/decisions/${editing}`, form);
        setItems(items.map(i => i._id === editing ? u : i));
      } else {
        const c = await api('POST', '/api/decisions', form);
        setItems([...items, c]);
      }
      setShowModal(false);
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('Delete this decision?')) return;
    await api('DELETE', `/api/decisions/${id}`);
    setItems(items.filter(i => i._id !== id));
  };

  const OC = { Founders: '#818cf8', 'Dev Team': '#34d399', Support: '#fb923c' };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <p style={{ margin: 0, fontSize: 13, color: '#6b7280', fontFamily: "'DM Sans', sans-serif" }}>Log key decisions so you never re-debate settled questions.</p>
        <Btn onClick={openAdd}>+ Log Decision</Btn>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[...items].sort((a, b) => b.date.localeCompare(a.date)).map((item, idx) => {
          const isOpen = expanded === item._id;
          const oc = OC[item.owner] || '#9ca3af';
          const adrNum = String(items.length - items.findIndex(i => i._id === item._id)).padStart(3, '0');
          return (
            <div key={item._id} style={{ background: '#fff', border: '1.5px solid #f0f0f0', borderRadius: 10, overflow: 'hidden' }}>
              <div onClick={() => setExpanded(isOpen ? null : item._id)} style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: '#f8f9fb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: '#374151', fontFamily: "'DM Mono', monospace", flexShrink: 0, lineHeight: 1.2, textAlign: 'center' }}>ADR<br/>{adrNum}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: '#111' }}>{item.title}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: "'DM Mono', monospace", marginTop: 2 }}>{item.date}</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: oc, fontFamily: "'DM Mono', monospace", background: oc + '18', padding: '2px 8px', borderRadius: 99 }}>{item.owner}</span>
                <span style={{ color: '#9ca3af', fontSize: 12 }}>{isOpen ? '▲' : '▼'}</span>
              </div>
              {isOpen && (
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid #f3f4f6' }}>
                  <div style={{ paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {item.context && (
                      <div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'DM Mono', monospace" }}>Context</span>
                        <p style={{ margin: '4px 0 0', fontSize: 13, color: '#374151', fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{item.context}</p>
                      </div>
                    )}
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'DM Mono', monospace" }}>Decision</span>
                      <p style={{ margin: '4px 0 0', fontSize: 13, color: '#111', fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, fontWeight: 500 }}>{item.decision}</p>
                    </div>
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
            <div><label style={lbl}>Date</label><Input type="date" value={form.date} onChange={v => setForm({ ...form, date: v })} /></div>
            <div><label style={lbl}>Owner</label><Select value={form.owner} onChange={v => setForm({ ...form, owner: v })} options={['Founders', 'Dev Team', 'Support']} /></div>
          </div>
          <div><label style={lbl}>Title</label><Input value={form.title} onChange={v => setForm({ ...form, title: v })} placeholder="Short title for this decision" /></div>
          <div><label style={lbl}>Context (why was this decision needed?)</label><Textarea value={form.context} onChange={v => setForm({ ...form, context: v })} placeholder="What problem triggered this?" rows={2} /></div>
          <div><label style={lbl}>Decision</label><Textarea value={form.decision} onChange={v => setForm({ ...form, decision: v })} placeholder="What was decided?" rows={2} /></div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── STATS BAR ─────────────────────────────────────────────────────────────────
function StatsBar({ data }) {
  const totalTasks = data.tasks.length;
  const doneTasks = data.tasks.filter(t => t.status === 'done').length;
  const totalFeatures = data.features.length;
  const doneFeatures = data.features.filter(f => f.status === 'done').length;
  const atRisk = data.roadmap.filter(r => r.status === 'at-risk' || r.status === 'off-track').length;
  const onTrack = data.roadmap.filter(r => r.status === 'on-track' || r.status === 'completed').length;

  const stats = [
    { label: 'Tasks Done', value: `${doneTasks}/${totalTasks}`, pct: totalTasks ? doneTasks / totalTasks : 0, color: '#6366f1' },
    { label: 'Features Done', value: `${doneFeatures}/${totalFeatures}`, pct: totalFeatures ? doneFeatures / totalFeatures : 0, color: '#22c55e' },
    { label: 'Milestones On Track', value: onTrack, pct: null, color: '#22c55e' },
    { label: 'Needs Attention', value: atRisk, pct: null, color: atRisk > 0 ? '#ef4444' : '#22c55e' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
      {stats.map(s => (
        <div key={s.label} style={{ background: '#fff', border: '1.5px solid #f0f0f0', borderRadius: 10, padding: '14px 16px' }}>
          <div style={{ fontSize: 11, color: '#9ca3af', fontFamily: "'DM Mono', monospace", textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{s.label}</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: '-0.02em' }}>{s.value}</div>
          {s.pct !== null && (
            <div style={{ marginTop: 8, height: 4, background: '#f3f4f6', borderRadius: 99 }}>
              <div style={{ height: '100%', width: `${s.pct * 100}%`, background: s.color, borderRadius: 99, transition: 'width 0.4s' }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── ROOT DASHBOARD ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('Roadmap');
  const [seeded, setSeeded] = useState(false);
  const [data, setData] = useState({ roadmap: [], features: [], tasks: [], docs: [], decisions: [] });
  const [loading, setLoading] = useState({ roadmap: true, features: true, tasks: true, docs: true, decisions: true });

  // Auto-seed on first load
  useEffect(() => {
    fetch('/api/seed', { method: 'POST' }).catch(() => {});
  }, []);

  // Load all data
  useEffect(() => {
    const endpoints = ['roadmap', 'features', 'tasks', 'docs', 'decisions'];
    endpoints.forEach(key => {
      fetch(`/api/${key}`)
        .then(r => r.json())
        .then(items => {
          setData(d => ({ ...d, [key]: items }));
          setLoading(l => ({ ...l, [key]: false }));
        })
        .catch(() => setLoading(l => ({ ...l, [key]: false })));
    });
  }, []);

  const setSection = useCallback((key) => (val) => {
    setData(d => ({ ...d, [key]: typeof val === 'function' ? val(d[key]) : val }));
  }, []);

  const tabLoading = loading[activeTab.toLowerCase()];

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fb', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #f1f1f1; }
        ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 99px; }
        button { transition: opacity 0.15s; }
        button:hover { opacity: 0.8; }
        a:hover { opacity: 0.8; }
      `}</style>

      {/* Top bar */}
      <div style={{ background: '#0f0f0f', padding: '0 28px', display: 'flex', alignItems: 'center', gap: 16, height: 52, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontSize: 14, fontWeight: 900 }}>S</span>
          </div>
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 15, letterSpacing: '-0.01em' }}>SAFE AI</span>
          <span style={{ color: '#4b5563', fontSize: 13 }}>— Vedha Technologies</span>
        </div>
        <div style={{ flex: 1 }} />
        {/* Tab nav in topbar */}
        <div style={{ display: 'flex', gap: 2 }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '6px 16px', borderRadius: 7, border: 'none', cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13,
              background: activeTab === tab ? '#1f1f1f' : 'transparent',
              color: activeTab === tab ? '#fff' : '#6b7280',
              transition: 'all 0.15s',
            }}>{tab}</button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <span style={{ color: '#4b5563', fontSize: 11, fontFamily: "'DM Mono', monospace" }}>6-person · pre-pilot</span>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: '#111', letterSpacing: '-0.02em' }}>Project Command Center</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>All changes save directly to your database.</p>
        </div>

        <StatsBar data={data} />

        <div style={{ background: '#fff', border: '1.5px solid #f0f0f0', borderRadius: 12, padding: '24px' }}>
          {activeTab === 'Roadmap'   && <RoadmapTab   items={data.roadmap}   setItems={setSection('roadmap')}   loading={loading.roadmap} />}
          {activeTab === 'Features'  && <FeaturesTab  items={data.features}  setItems={setSection('features')}  loading={loading.features} />}
          {activeTab === 'Tasks'     && <TasksTab     items={data.tasks}     setItems={setSection('tasks')}     loading={loading.tasks} />}
          {activeTab === 'Docs'      && <DocsTab      items={data.docs}      setItems={setSection('docs')}      loading={loading.docs} />}
          {activeTab === 'Decisions' && <DecisionsTab items={data.decisions} setItems={setSection('decisions')} loading={loading.decisions} />}
        </div>
      </div>
    </div>
  );
}

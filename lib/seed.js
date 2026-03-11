export const seedRoadmap = [
  { phase: 'Planning', title: 'Product Requirements Doc', startDate: '2025-03-01', endDate: '2025-03-20', deadline: '2025-03-20', isDeadlineFlagged: true, status: 'completed', owner: 'Founders' },
  { phase: 'Planning', title: 'Technical Architecture', startDate: '2025-03-10', endDate: '2025-04-05', deadline: null, isDeadlineFlagged: false, status: 'completed', owner: 'Founders' },
  { phase: 'Planning', title: 'UI/UX Wireframes (Teacher Portal)', startDate: '2025-04-01', endDate: '2025-04-25', deadline: '2025-04-25', isDeadlineFlagged: true, status: 'on-track', owner: 'Founders' },
  { phase: 'Development', title: 'Sprint 1–2: Auth + School Setup', startDate: '2025-04-10', endDate: '2025-05-10', deadline: '2025-05-10', isDeadlineFlagged: true, status: 'on-track', owner: 'Dev Team' },
  { phase: 'Development', title: 'Sprint 3–4: Core School Ops', startDate: '2025-05-12', endDate: '2025-06-10', deadline: null, isDeadlineFlagged: false, status: 'not-started', owner: 'Dev Team' },
  { phase: 'Development', title: 'Sprint 5–6: Content Layer', startDate: '2025-06-12', endDate: '2025-07-10', deadline: null, isDeadlineFlagged: false, status: 'not-started', owner: 'Dev Team' },
  { phase: 'Development', title: 'Sprint 7–8: SAFE AI Core (RAG)', startDate: '2025-07-12', endDate: '2025-08-15', deadline: '2025-08-15', isDeadlineFlagged: true, status: 'not-started', owner: 'Dev Team' },
  { phase: 'Development', title: 'Sprint 9–10: Assessment + Scheduling', startDate: '2025-08-18', endDate: '2025-09-15', deadline: null, isDeadlineFlagged: false, status: 'not-started', owner: 'Dev Team' },
  { phase: 'Development', title: 'Sprint 11–12: Billing + Pilot Hardening', startDate: '2025-09-18', endDate: '2025-10-20', deadline: '2025-10-20', isDeadlineFlagged: true, status: 'not-started', owner: 'Dev Team' },
  { phase: 'Deployment', title: 'Production Infra + Runbooks', startDate: '2025-10-01', endDate: '2025-10-20', deadline: null, isDeadlineFlagged: false, status: 'not-started', owner: 'Dev Team' },
  { phase: 'Deployment', title: 'Pilot School Onboarding (3 schools)', startDate: '2025-10-15', endDate: '2025-11-15', deadline: '2025-11-15', isDeadlineFlagged: true, status: 'not-started', owner: 'Support' },
  { phase: 'Marketing', title: 'School Discovery Interviews (5 schools)', startDate: '2025-04-01', endDate: '2025-04-30', deadline: '2025-04-30', isDeadlineFlagged: true, status: 'on-track', owner: 'Founders' },
  { phase: 'Marketing', title: 'Sales Deck + One-Pager', startDate: '2025-09-01', endDate: '2025-09-30', deadline: null, isDeadlineFlagged: false, status: 'not-started', owner: 'Founders' },
  { phase: 'Marketing', title: 'Pilot Case Studies', startDate: '2025-11-01', endDate: '2025-12-01', deadline: null, isDeadlineFlagged: false, status: 'not-started', owner: 'Founders' },
];

export const seedFeatures = [
  { phase: 'Planning', name: 'Multi-tenant school isolation (RBAC)', priority: 'critical', status: 'done', notes: 'Row-level scoping via school_id on all tables' },
  { phase: 'Planning', name: 'JWT Auth with refresh tokens', priority: 'critical', status: 'done', notes: '' },
  { phase: 'Development', name: 'Teacher portal — Class workspace IA', priority: 'critical', status: 'active', notes: 'Overview, Timeline, Students, Content, Quizzes tabs' },
  { phase: 'Development', name: 'RAG pipeline with grounding checker', priority: 'critical', status: 'active', notes: 'No general-knowledge fallback — core product promise' },
  { phase: 'Development', name: 'Student AI chat (SAFE AI)', priority: 'critical', status: 'upcoming', notes: 'Only answers from teacher-approved syllabus content' },
  { phase: 'Development', name: 'Lesson upload + syllabus management', priority: 'high', status: 'upcoming', notes: 'PDF/DOCX parsing, chunking, vector indexing' },
  { phase: 'Development', name: 'Assignment + submission module', priority: 'high', status: 'upcoming', notes: '' },
  { phase: 'Development', name: 'Grading + grade reports', priority: 'high', status: 'upcoming', notes: '' },
  { phase: 'Development', name: 'Quiz generator (grounding-gated)', priority: 'medium', status: 'upcoming', notes: 'Must route through RAG pipeline, not raw LLM' },
  { phase: 'Deployment', name: 'Stripe billing + subscription tiers', priority: 'high', status: 'upcoming', notes: '' },
  { phase: 'Deployment', name: 'School onboarding SOP', priority: 'high', status: 'upcoming', notes: '' },
  { phase: 'Marketing', name: 'Pilot school outreach (3 schools)', priority: 'critical', status: 'active', notes: '' },
];

export const seedTasks = [
  { phase: 'Planning', title: 'Finalize PRD v1', assignee: 'Founders', priority: 'high', status: 'done' },
  { phase: 'Planning', title: 'Complete DB schema design', assignee: 'Dev Team', priority: 'high', status: 'done' },
  { phase: 'Planning', title: 'Teacher portal IA wireframes in Figma', assignee: 'Founders', priority: 'high', status: 'active' },
  { phase: 'Development', title: 'Scaffold Node.js + Express backend', assignee: 'Dev Team', priority: 'critical', status: 'active' },
  { phase: 'Development', title: 'Supabase project setup + migrations', assignee: 'Dev Team', priority: 'critical', status: 'active' },
  { phase: 'Development', title: 'Auth module: register, login, refresh', assignee: 'Dev Team', priority: 'critical', status: 'upcoming' },
  { phase: 'Development', title: 'School + Admin registration API', assignee: 'Dev Team', priority: 'critical', status: 'upcoming' },
  { phase: 'Development', title: 'Set up Pinecone vector index', assignee: 'Dev Team', priority: 'high', status: 'upcoming' },
  { phase: 'Deployment', title: 'Railway dev + prod environments', assignee: 'Dev Team', priority: 'high', status: 'upcoming' },
  { phase: 'Deployment', title: 'Sentry + PostHog integration', assignee: 'Dev Team', priority: 'medium', status: 'upcoming' },
  { phase: 'Deployment', title: 'Write school onboarding guide', assignee: 'Support', priority: 'high', status: 'upcoming' },
  { phase: 'Deployment', title: 'Draft incident response plan', assignee: 'Support', priority: 'medium', status: 'upcoming' },
  { phase: 'Marketing', title: '5 school discovery interviews', assignee: 'Founders', priority: 'critical', status: 'active' },
  { phase: 'Marketing', title: 'Draft sales one-pager', assignee: 'Founders', priority: 'medium', status: 'upcoming' },
];

export const seedDocs = [
  { phase: 'Planning', title: 'Product Requirements Doc (PRD)', url: '', status: 'active', notes: 'Core feature definitions, user stories, success metrics' },
  { phase: 'Planning', title: 'Technical Architecture', url: '', status: 'active', notes: '18-module API design, DB schema, RAG architecture' },
  { phase: 'Planning', title: 'Competitive Landscape', url: '', status: 'draft', notes: 'SchoolAI, Flint K12, Khanmigo, MeraTutor' },
  { phase: 'Development', title: 'API Reference (v3)', url: '', status: 'draft', notes: 'All endpoint schemas, auth, error codes' },
  { phase: 'Development', title: 'DB Schema Doc', url: '', status: 'active', notes: '15 tables, RLS policies, indexes' },
  { phase: 'Development', title: 'Sprint Log', url: '', status: 'active', notes: 'Sprint goals, velocity, retrospective notes' },
  { phase: 'Deployment', title: 'Deployment Runbook', url: '', status: 'draft', notes: '' },
  { phase: 'Deployment', title: 'School Onboarding SOP', url: '', status: 'draft', notes: '' },
  { phase: 'Marketing', title: 'Investor Pitch Deck', url: '', status: 'draft', notes: '' },
  { phase: 'Marketing', title: 'School Sales Deck', url: '', status: 'draft', notes: '' },
];

export const seedDecisions = [
  { date: '2025-03-01', title: 'No general-knowledge fallback in SAFE AI', context: 'Core product promise — AI only answers from teacher-uploaded content', decision: 'Eliminate GK fallback path entirely from RAG architecture. Any query without a grounded source gets a hard rejection.', owner: 'Founders' },
  { date: '2025-03-05', title: 'Use Pinecone for vector storage', context: 'Need managed vector DB with free tier for pilot phase', decision: 'Pinecone free tier (1 index, 100K vectors) is sufficient through pilot. Revisit at scale.', owner: 'Dev Team' },
  { date: '2025-03-08', title: 'Class-centric IA for teacher portal', context: 'Teachers think in terms of classes, not subjects or dashboards', decision: 'Class workspace is the primary working context. Dashboard is a read-only health check only.', owner: 'Founders' },
];

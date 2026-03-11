import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import DocLibrary from '@/models/DocLibrary';

const SEED_DOCS = [
  // ── Product ─────────────────────────────────────────────
  {
    category: 'Product', title: 'Product Requirements Doc (PRD)', isPrebuilt: true,
    subtitle: 'Core specs, user stories, and acceptance criteria for the platform',
    audiences: ['Team', 'Investors'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Problem Statement', description: 'What problem are we solving and for whom?' },
      { heading: 'Goals & Success Metrics', description: 'KPIs and measurable outcomes for this release' },
      { heading: 'User Stories', description: 'Role-based stories covering core flows' },
      { heading: 'Feature Specifications', description: 'Detailed description of each feature' },
      { heading: 'Out of Scope', description: 'What is explicitly not being built' },
      { heading: 'Acceptance Criteria', description: 'Definition of done for each feature' },
    ],
  },
  {
    category: 'Product', title: 'User Research & Discovery Notes', isPrebuilt: true,
    subtitle: 'Raw interview transcripts, patterns, and actionable insights',
    audiences: ['Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Research Questions', description: 'What we set out to learn' },
      { heading: 'Participant Profiles', description: 'Who we spoke to and their context' },
      { heading: 'Interview Transcripts', description: 'Key quotes and raw notes per session' },
      { heading: 'Patterns & Themes', description: 'Recurring pain points and motivations' },
      { heading: 'Insights & Implications', description: 'What this means for the product' },
    ],
  },
  {
    category: 'Product', title: 'Competitive Analysis', isPrebuilt: true,
    subtitle: 'Landscape map, feature matrix, and positioning gaps',
    audiences: ['Team', 'Investors'], priority: 'Important', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Competitors Overview', description: 'Who the key players are in the space' },
      { heading: 'Feature Comparison Matrix', description: 'Side-by-side feature breakdown' },
      { heading: 'Pricing Comparison', description: 'Pricing models and tiers across competitors' },
      { heading: 'Our Differentiators', description: 'Where we win and why' },
      { heading: 'Positioning Statement', description: 'One-paragraph summary of our unique position' },
    ],
  },
  {
    category: 'Product', title: 'Product Roadmap (Narrative)', isPrebuilt: true,
    subtitle: 'Phase-by-phase narrative of what we are building and why',
    audiences: ['Team', 'Investors', 'Accelerators'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Vision', description: 'Where we are going and why it matters' },
      { heading: 'Phase 1 — MVP', description: 'Core features shipping in the first pilot' },
      { heading: 'Phase 2 — Growth', description: 'Expansion features after pilot feedback' },
      { heading: 'Phase 3 — Scale', description: 'Platform features for district-wide rollout' },
      { heading: 'Dependencies & Risks', description: 'Key assumptions and mitigation strategies' },
    ],
  },

  // ── Technical ────────────────────────────────────────────
  {
    category: 'Technical', title: 'System Architecture Document', isPrebuilt: true,
    subtitle: 'High-level system design, component diagram, and data flows',
    audiences: ['Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Dev Team',
    outline: [
      { heading: 'Architecture Overview', description: 'Diagram and narrative of the system' },
      { heading: 'Frontend Stack', description: 'Frameworks, libraries, and design system' },
      { heading: 'Backend & API Layer', description: 'Server, routing, and middleware decisions' },
      { heading: 'Database Design', description: 'Data model, relationships, and storage strategy' },
      { heading: 'AI / ML Integration', description: 'How the AI tutor layer connects to the platform' },
      { heading: 'Deployment & Infrastructure', description: 'Hosting, CI/CD, and environment strategy' },
    ],
  },
  {
    category: 'Technical', title: 'API Reference (v3)', isPrebuilt: true,
    subtitle: 'Endpoint catalogue, auth, request/response schemas',
    audiences: ['Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Dev Team',
    outline: [
      { heading: 'Authentication', description: 'JWT flow, token refresh, and role scopes' },
      { heading: 'User Endpoints', description: 'CRUD for students, teachers, and admins' },
      { heading: 'Curriculum Endpoints', description: 'Lesson, quiz, and progress APIs' },
      { heading: 'AI Endpoints', description: 'Prompt routing, response streaming, and feedback' },
      { heading: 'Error Codes', description: 'Standard error responses and handling guide' },
    ],
  },
  {
    category: 'Technical', title: 'Local Development Setup Guide', isPrebuilt: true,
    subtitle: 'Step-by-step guide for onboarding new developers',
    audiences: ['Team', 'Hires'], priority: 'Important', status: 'Not Started',
    owner: 'Dev Team',
    outline: [
      { heading: 'Prerequisites', description: 'Node, Docker, environment dependencies' },
      { heading: 'Repository Setup', description: 'Clone, install, and configure .env' },
      { heading: 'Running Locally', description: 'Start dev, seed DB, and verify' },
      { heading: 'Testing', description: 'How to run unit and integration tests' },
      { heading: 'Troubleshooting', description: 'Common issues and fixes' },
    ],
  },
  {
    category: 'Technical', title: 'Security & Data Privacy Specification', isPrebuilt: true,
    subtitle: 'FERPA compliance, data handling, and threat model',
    audiences: ['Team', 'Schools'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Data Classification', description: 'What data we store and sensitivity levels' },
      { heading: 'FERPA Compliance', description: 'How we meet student privacy requirements' },
      { heading: 'Authentication & Auth', description: 'Role-based access control model' },
      { heading: 'Encryption', description: 'At-rest and in-transit encryption standards' },
      { heading: 'Incident Response', description: 'Breach notification and response plan' },
    ],
  },

  // ── Business ─────────────────────────────────────────────
  {
    category: 'Business', title: 'Company One-Pager', isPrebuilt: true,
    subtitle: 'Single-page executive summary for quick introductions',
    audiences: ['Investors', 'Accelerators', 'Schools'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Problem', description: 'The gap in K-12 personalized learning' },
      { heading: 'Solution', description: 'What SAFE AI does and for whom' },
      { heading: 'Traction', description: 'Key metrics, pilots, and partnerships' },
      { heading: 'Business Model', description: 'How we make money' },
      { heading: 'Team', description: 'Founders and key credentials' },
      { heading: 'Ask', description: 'What we are raising and what for' },
    ],
  },
  {
    category: 'Business', title: 'Investor Pitch Deck', isPrebuilt: true,
    subtitle: '12-slide narrative deck for seed fundraising',
    audiences: ['Investors', 'Accelerators'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Title & Hook', description: 'Opening slide with one-liner' },
      { heading: 'Problem', description: 'The pain and its scale' },
      { heading: 'Solution', description: 'Product demo or screenshot' },
      { heading: 'Market Size', description: 'TAM, SAM, SOM breakdown' },
      { heading: 'Business Model', description: 'Revenue streams and unit economics' },
      { heading: 'Traction', description: 'Pilot results and growth signals' },
      { heading: 'Go-To-Market', description: 'How we acquire schools' },
      { heading: 'Team', description: 'Why we are the right team' },
      { heading: 'Financials', description: '18-month forecast and burn rate' },
      { heading: 'The Ask', description: 'Raise amount and use of funds' },
    ],
  },
  {
    category: 'Business', title: 'Financial Model', isPrebuilt: true,
    subtitle: '18-month P&L, revenue forecast, and unit economics',
    audiences: ['Investors', 'Accelerators'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Revenue Assumptions', description: 'Pricing, seat counts, and growth rates' },
      { heading: 'Cost Structure', description: 'Headcount, infra, and sales costs' },
      { heading: 'P&L Projection', description: 'Month-by-month 18-month forecast' },
      { heading: 'Unit Economics', description: 'CAC, LTV, and payback period per school' },
      { heading: 'Funding Milestones', description: 'What each funding tranche unlocks' },
    ],
  },
  {
    category: 'Business', title: 'Accelerator Application Kit', isPrebuilt: true,
    subtitle: 'Reusable answers for YC, Techstars, and similar programs',
    audiences: ['Accelerators'], priority: 'Important', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Company Description', description: 'Stock 200-word intro' },
      { heading: 'Why Now', description: 'Market timing and trend tailwind' },
      { heading: 'Founder Story', description: 'Why this team, why this problem' },
      { heading: 'Progress & Traction', description: 'Pilots, revenue, and key milestones' },
      { heading: 'Use of Funds', description: 'Breakdown of how program funding is deployed' },
    ],
  },

  // ── Go-To-Market ─────────────────────────────────────────
  {
    category: 'Go-To-Market', title: 'Ideal Customer Profile (ICP)', isPrebuilt: true,
    subtitle: 'Firmographic and psychographic profile of our best-fit schools',
    audiences: ['Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'School Demographics', description: 'Size, grade range, funding type, and geography' },
      { heading: 'Decision Maker Profile', description: 'Who buys, who influences, who blocks' },
      { heading: 'Pain Triggers', description: 'Events that make them open to a solution' },
      { heading: 'Disqualifiers', description: 'Signals that indicate a bad fit' },
      { heading: 'Example Accounts', description: 'Real schools that match the ICP' },
    ],
  },
  {
    category: 'Go-To-Market', title: 'School Sales Playbook', isPrebuilt: true,
    subtitle: 'End-to-end sales motion from cold outreach to signed contract',
    audiences: ['Team', 'Hires'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Prospecting', description: 'Where to find leads and qualification criteria' },
      { heading: 'Outreach Templates', description: 'Cold email, LinkedIn, and call scripts' },
      { heading: 'Discovery Call Guide', description: 'Questions to uncover pain and budget' },
      { heading: 'Demo Script', description: 'Flow and talking points for a 30-min demo' },
      { heading: 'Objection Handling', description: 'Common objections and counter-responses' },
      { heading: 'Proposal & Close', description: 'Proposal template and negotiation guidance' },
    ],
  },
  {
    category: 'Go-To-Market', title: 'Pilot School Onboarding SOP', isPrebuilt: true,
    subtitle: 'Step-by-step checklist for getting a school live in under 2 weeks',
    audiences: ['Team', 'Schools'], priority: 'Must Have', status: 'Not Started',
    owner: 'Dev Team',
    outline: [
      { heading: 'Pre-Launch Checklist', description: 'Agreements signed, accounts set up, data imported' },
      { heading: 'Week 1 — Setup', description: 'Platform config, teacher training, and roster import' },
      { heading: 'Week 2 — Soft Launch', description: 'Student onboarding and first lessons' },
      { heading: 'Go-Live Criteria', description: 'What must be true before full rollout' },
      { heading: 'Support Contacts', description: 'Who to call for what during and after onboarding' },
    ],
  },
  {
    category: 'Go-To-Market', title: 'Pilot Case Study Template', isPrebuilt: true,
    subtitle: 'Fill-in template to convert pilot results into sales collateral',
    audiences: ['Investors', 'Schools', 'Accelerators'], priority: 'Important', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'School Background', description: 'Size, location, and prior learning challenges' },
      { heading: 'Challenge', description: 'Specific problem the school faced' },
      { heading: 'Solution Deployed', description: 'What modules and features they used' },
      { heading: 'Results', description: 'Measurable outcomes: engagement, scores, teacher time saved' },
      { heading: 'Quote', description: 'Testimonial from teacher or principal' },
    ],
  },

  // ── People & Ops ─────────────────────────────────────────
  {
    category: 'People & Ops', title: 'Job Description Templates', isPrebuilt: true,
    subtitle: 'Ready-to-post JDs for first 5 hires',
    audiences: ['Hires'], priority: 'Important', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Full-Stack Engineer', description: 'JD for primary engineering hire' },
      { heading: 'Curriculum Designer', description: 'JD for education content hire' },
      { heading: 'Customer Success Manager', description: 'JD for school-facing CS hire' },
      { heading: 'Sales Development Rep', description: 'JD for outbound SDR' },
      { heading: 'Head of Operations', description: 'JD for first ops hire' },
    ],
  },
  {
    category: 'People & Ops', title: 'Team Operating Agreement', isPrebuilt: true,
    subtitle: 'How we work: communication norms, meeting cadences, and decision-making',
    audiences: ['Team'], priority: 'Important', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Communication Channels', description: 'What tool for what type of message' },
      { heading: 'Meeting Cadences', description: 'Weekly standups, sprint reviews, 1:1s' },
      { heading: 'Decision-Making Framework', description: 'Who decides what and how' },
      { heading: 'Working Hours & Norms', description: 'Availability expectations and async guidelines' },
      { heading: 'Conflict Resolution', description: 'How to escalate and resolve disagreements' },
    ],
  },
  {
    category: 'People & Ops', title: 'Founder Agreement & Equity Split', isPrebuilt: true,
    subtitle: 'Formalized equity, vesting, and role responsibilities between founders',
    audiences: ['Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Equity Split', description: 'Ownership percentages per founder' },
      { heading: 'Vesting Schedule', description: '4-year vest with 1-year cliff details' },
      { heading: 'Roles & Responsibilities', description: 'Who owns what domain' },
      { heading: 'IP Assignment', description: 'All IP assigned to the company' },
      { heading: 'Departure Clauses', description: 'What happens if a founder leaves' },
    ],
  },

  // ── Legal & Compliance ───────────────────────────────────
  {
    category: 'Legal & Compliance', title: 'School Master Service Agreement (MSA)', isPrebuilt: true,
    subtitle: 'Standard contract template for school district partnerships',
    audiences: ['Schools'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Scope of Services', description: 'What SAFE AI provides under the agreement' },
      { heading: 'Data Processing Terms', description: 'FERPA-compliant data handling obligations' },
      { heading: 'Fees & Payment', description: 'Pricing, invoicing, and late payment terms' },
      { heading: 'Term & Termination', description: 'Contract length and exit conditions' },
      { heading: 'Liability & Indemnification', description: 'Liability caps and mutual indemnity' },
    ],
  },
  {
    category: 'Legal & Compliance', title: 'Privacy Policy', isPrebuilt: true,
    subtitle: 'Student and user data privacy policy (FERPA/COPPA compliant)',
    audiences: ['Schools', 'Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Data We Collect', description: 'Types of data collected from users' },
      { heading: 'How We Use Data', description: 'Purposes for which data is processed' },
      { heading: 'Data Sharing', description: 'Third parties with whom data is shared' },
      { heading: 'Student Data Rights', description: 'FERPA rights and how to exercise them' },
      { heading: 'Contact & Updates', description: 'How to reach us and how we notify of changes' },
    ],
  },
  {
    category: 'Legal & Compliance', title: 'Terms of Service', isPrebuilt: true,
    subtitle: 'Platform terms governing teacher and admin usage',
    audiences: ['Schools', 'Team'], priority: 'Must Have', status: 'Not Started',
    owner: 'Founders',
    outline: [
      { heading: 'Acceptance of Terms', description: 'How users agree to these terms' },
      { heading: 'Permitted Use', description: 'Allowed and prohibited uses of the platform' },
      { heading: 'Account Responsibilities', description: 'User obligations around credentials and security' },
      { heading: 'Intellectual Property', description: 'Ownership of content and platform IP' },
      { heading: 'Dispute Resolution', description: 'Governing law and arbitration clause' },
    ],
  },
];

export async function POST() {
  await dbConnect();
  const count = await DocLibrary.countDocuments();
  if (count > 0) return NextResponse.json({ skipped: true, count });
  await DocLibrary.insertMany(SEED_DOCS);
  return NextResponse.json({ seeded: SEED_DOCS.length });
}

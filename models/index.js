import mongoose from 'mongoose';

const RoadmapSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning','Development','Deployment','Marketing'], required: true },
  title: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  deadline: { type: String, default: null },
  hasDeadline: { type: Boolean, default: false },
  status: { type: String, enum: ['not-started','on-track','at-risk','off-track','completed'], default: 'not-started' },
  owner: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true });

const FeatureSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning','Development','Deployment','Marketing'], required: true },
  name: { type: String, required: true },
  priority: { type: String, enum: ['critical','high','medium','low'], default: 'medium' },
  status: { type: String, enum: ['upcoming','active','done'], default: 'upcoming' },
  notes: { type: String, default: '' },
}, { timestamps: true });

const TaskSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning','Development','Deployment','Marketing'], required: true },
  title: { type: String, required: true },
  assignee: { type: String, default: 'Dev Team' },
  priority: { type: String, enum: ['critical','high','medium','low'], default: 'medium' },
  status: { type: String, enum: ['upcoming','active','done'], default: 'upcoming' },
}, { timestamps: true });

const DocSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning','Development','Deployment','Marketing'], required: true },
  title: { type: String, required: true },
  url: { type: String, default: '' },
  status: { type: String, enum: ['draft','active','archived'], default: 'draft' },
  notes: { type: String, default: '' },
}, { timestamps: true });

const DecisionSchema = new mongoose.Schema({
  date: { type: String, required: true },
  title: { type: String, required: true },
  context: { type: String, default: '' },
  decision: { type: String, required: true },
  owner: { type: String, default: 'Founders' },
}, { timestamps: true });

export const Roadmap  = mongoose.models.Roadmap  || mongoose.model('Roadmap',  RoadmapSchema);
export const Feature  = mongoose.models.Feature  || mongoose.model('Feature',  FeatureSchema);
export const Task     = mongoose.models.Task     || mongoose.model('Task',     TaskSchema);
export const Doc      = mongoose.models.Doc      || mongoose.model('Doc',      DocSchema);
export const Decision = mongoose.models.Decision || mongoose.model('Decision', DecisionSchema);

import mongoose from 'mongoose';

const RoadmapSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning', 'Development', 'Deployment', 'Marketing'], required: true },
  title: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  deadline: { type: String, default: null },
  isDeadlineFlagged: { type: Boolean, default: false },
  status: { type: String, enum: ['on-track', 'off-track', 'at-risk', 'completed', 'not-started'], default: 'not-started' },
  owner: { type: String, default: '' },
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Roadmap || mongoose.model('Roadmap', RoadmapSchema);

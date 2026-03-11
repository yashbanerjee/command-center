import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning', 'Development', 'Deployment', 'Marketing'], required: true },
  title: { type: String, required: true },
  assignee: { type: String, default: 'Dev Team' },
  priority: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  status: { type: String, enum: ['upcoming', 'active', 'done'], default: 'upcoming' },
}, { timestamps: true });

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);

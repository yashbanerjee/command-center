import mongoose from 'mongoose';

const FeatureSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning', 'Development', 'Deployment', 'Marketing'], required: true },
  name: { type: String, required: true },
  priority: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  status: { type: String, enum: ['upcoming', 'active', 'done'], default: 'upcoming' },
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Feature || mongoose.model('Feature', FeatureSchema);

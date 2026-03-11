import mongoose from 'mongoose';

const DocSchema = new mongoose.Schema({
  phase: { type: String, enum: ['Planning', 'Development', 'Deployment', 'Marketing'], required: true },
  title: { type: String, required: true },
  url: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft' },
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.Doc || mongoose.model('Doc', DocSchema);

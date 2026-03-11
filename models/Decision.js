import mongoose from 'mongoose';

const DecisionSchema = new mongoose.Schema({
  date: { type: String, required: true },
  title: { type: String, required: true },
  context: { type: String, default: '' },
  decision: { type: String, required: true },
  owner: { type: String, default: 'Founders' },
}, { timestamps: true });

export default mongoose.models.Decision || mongoose.model('Decision', DecisionSchema);

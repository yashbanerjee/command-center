import mongoose from 'mongoose';

const OutlineItemSchema = new mongoose.Schema({
  heading: { type: String, default: '' },
  description: { type: String, default: '' },
}, { _id: false });

const DocLibrarySchema = new mongoose.Schema({
  category: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  audiences: { type: [String], default: [] },
  priority: { type: String, enum: ['Must Have', 'Important', 'Nice to Have'], default: 'Important' },
  status: { type: String, enum: ['Not Started', 'In Progress', 'In Review', 'Done'], default: 'Not Started' },
  url: { type: String, default: '' },
  owner: { type: String, default: '' },
  dueDate: { type: String, default: '' },
  outline: { type: [OutlineItemSchema], default: [] },
  isPrebuilt: { type: Boolean, default: false },
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.models.DocLibrary || mongoose.model('DocLibrary', DocLibrarySchema);

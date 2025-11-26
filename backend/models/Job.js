import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    company: String,
    location: String,
    type: { type: String, enum: ['full-time', 'part-time', 'internship'] },
    salaryRange: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Job = mongoose.model('Job', jobSchema);

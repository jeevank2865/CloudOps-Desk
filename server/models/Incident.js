import mongoose from 'mongoose';

export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const ENVIRONMENTS = ['Development', 'Testing', 'Production'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 200,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 5000,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    environment: {
      type: String,
      required: true,
      enum: ENVIRONMENTS,
    },
    severity: {
      type: String,
      required: true,
      enum: SEVERITIES,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Open',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

incidentSchema.index({ reportedBy: 1, createdAt: -1 });
incidentSchema.index({ reportedBy: 1, status: 1, severity: 1 });

export default mongoose.model('Incident', incidentSchema);

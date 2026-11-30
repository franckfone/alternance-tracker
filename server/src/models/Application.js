import mongoose from 'mongoose';

export const STATUSES = ['a_postuler', 'postulee', 'relance', 'entretien', 'offre', 'refusee'];

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120 },
    status: { type: String, enum: STATUSES, default: 'a_postuler' },
    offerUrl: { type: String, trim: true },
    contactName: { type: String, trim: true, maxlength: 120 },
    contactEmail: { type: String, trim: true, lowercase: true },
    appliedAt: { type: Date },
    followUpAt: { type: Date },
    notes: { type: String, maxlength: 2000 },
  },
  { timestamps: true },
);

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ company: 'text', position: 'text' });

applicationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Application = mongoose.model('Application', applicationSchema);

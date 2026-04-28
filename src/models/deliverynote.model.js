import { Schema, model } from 'mongoose';

const workerSub = new Schema(
  {
    name: { type: String, required: true, trim: true },
    hours: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    client: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },

    format: { type: String, enum: ['material', 'hours'], required: true },
    description: { type: String, default: '' },
    workDate: { type: Date, default: Date.now },

    material: { type: String, default: '' },
    quantity: { type: Number, default: 0, min: 0 },
    unit: { type: String, default: '' },

    hours: { type: Number, default: 0, min: 0 },
    workers: { type: [workerSub], default: [] },

    signed: { type: Boolean, default: false },
    signedAt: { type: Date, default: null },
    signatureUrl: { type: String, default: null },
    pdfUrl: { type: String, default: null },

    deleted: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

schema.index({ company: 1, workDate: -1 });

export default model('DeliveryNote', schema);

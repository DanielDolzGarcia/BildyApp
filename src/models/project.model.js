import { Schema, model } from 'mongoose';

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    client: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
    name: { type: String, required: true, trim: true },
    projectCode: { type: String, required: true, trim: true },
    address: {
      street: { type: String, default: '' },
      number: { type: String, default: '' },
      postal: { type: String, default: '' },
      city: { type: String, default: '' },
      province: { type: String, default: '' },
    },
    email: { type: String, default: '', lowercase: true, trim: true },
    notes: { type: String, default: '' },
    active: { type: Boolean, default: true },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

// el codigo de proyecto es unico dentro de la misma empresa
schema.index({ company: 1, projectCode: 1 }, { unique: true });

export default model('Project', schema);

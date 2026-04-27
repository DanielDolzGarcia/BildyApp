import { Schema, model } from 'mongoose';

const schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true, trim: true },
    cif: { type: String, required: true, uppercase: true, trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    phone: { type: String, default: '' },
    address: {
      street: { type: String, default: '' },
      number: { type: String, default: '' },
      postal: { type: String, default: '' },
      city: { type: String, default: '' },
      province: { type: String, default: '' },
    },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

// no puede repetirse cif dentro de la misma empresa
schema.index({ company: 1, cif: 1 }, { unique: true });

export default model('Client', schema);

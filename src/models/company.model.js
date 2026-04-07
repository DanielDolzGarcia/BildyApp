import { Schema, model } from 'mongoose';

const schema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    cif: { type: String, required: true, unique: true, uppercase: true },
    freelance: { type: Boolean, default: false },
    logoUrl: { type: String, default: null },
    address: {
      street: { type: String, default: '' },
      number: { type: Number, default: 0 },
      postal: { type: String, default: '' },
      city: { type: String, default: '' },
      province: { type: String, default: '' },
    },
    removed: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

schema.index({ owner: 1 });

export default model('Company', schema);

import { Schema, model } from 'mongoose';

const addressSub = {
  street: { type: String, default: '' },
  number: { type: Number, default: 0 },
  postal: { type: String, default: '' },
  city: { type: String, default: '' },
  province: { type: String, default: '' },
};

const schema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    name: { type: String, default: '' },
    lastName: { type: String, default: '' },
    nif: { type: String, default: '', uppercase: true },
    role: { type: String, enum: ['admin', 'guest'], default: 'admin' },
    state: { type: String, enum: ['pending', 'active'], default: 'pending' },
    confirmCode: { type: String, select: false },
    triesLeft: { type: Number, default: 3 },
    sessionToken: { type: String, default: null, select: false },
    company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
    address: addressSub,
    removed: { type: Boolean, default: false },
    removedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// lo pide el enunciado: virtual fullName = name + lastName
schema.virtual('fullName').get(function () {
  return `${this.name} ${this.lastName}`.trim();
});

schema.index({ company: 1 });
schema.index({ role: 1, state: 1 });

schema.methods.toSafe = function () {
  const o = this.toObject({ virtuals: true });
  delete o.password;
  delete o.confirmCode;
  delete o.sessionToken;
  return o;
};

export default model('User', schema);

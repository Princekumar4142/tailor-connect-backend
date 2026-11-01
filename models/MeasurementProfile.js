const mongoose = require('mongoose');

const measurementProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, default: 'Standard Fit' }, // e.g. "Formal Suits", "Kurtas", "Slim Fit"
    recipientName: { type: String, default: 'Self' },
    unit: { type: String, enum: ['inches', 'cm'], default: 'inches' },
    chest: { type: Number, default: 0 },
    waist: { type: Number, default: 0 },
    hip: { type: Number, default: 0 },
    shoulder: { type: Number, default: 0 },
    sleeveLength: { type: Number, default: 0 },
    inseam: { type: Number, default: 0 },
    neck: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    bicep: { type: Number, default: 0 },
    wrist: { type: Number, default: 0 },
    thigh: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MeasurementProfile', measurementProfileSchema);

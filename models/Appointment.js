const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tailor: { type: mongoose.Schema.Types.ObjectId, ref: 'Tailor' },
    date: { type: String, required: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true }, // e.g., '10:00 AM - 12:00 PM'
    garmentTypes: [{ type: String }], // e.g. ['Suit', 'Kurta']
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
      phone: { type: String, required: true },
    },
    bringFabricSwatches: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['Booked', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Booked',
    },
    notes: { type: String, default: '' },
    assignedSpecialist: { type: String, default: 'ThreadCraft Master Tailor' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tailor: { type: mongoose.Schema.Types.ObjectId, ref: 'Tailor', required: true },

    orderType: {
      type: String,
      enum: ['Custom Order', 'Alteration', 'Corporate Order', 'Ready-made Design'],
      default: 'Custom Order',
    },

    garmentType: { type: String, required: true }, // e.g. Suit, Blouse, Kurta
    description: { type: String, default: '' },

    // Digital measurements
    measurements: {
      chest: Number,
      waist: Number,
      hip: Number,
      shoulder: Number,
      sleeveLength: Number,
      inseam: Number,
      neck: Number,
      height: Number,
      notes: String,
    },
    requestHomeMeasurement: { type: Boolean, default: false },

    // Fabric sourcing
    fabricProvidedByCustomer: { type: Boolean, default: true },
    fabricSourcingRequested: { type: Boolean, default: false },
    fabricDetails: { type: String, default: '' },
    fabricRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Fabric' },
    fabricMeters: { type: Number, default: 0 },

    // Virtual Try-On & Customizer Configuration (from Slide 10)
    customizerConfig: {
      garmentSilhouette: String,
      fabricColor: String,
      fabricPattern: String,
      collarStyle: String,
      lapelStyle: String,
      cuffStyle: String,
      buttonType: String,
      pocketStyle: String,
      customMonogram: String,
      snapshotUrl: String,
    },

    // Alteration items (from Slide 11, 12)
    alterationItems: [
      {
        garment: String,
        alterationType: String, // e.g. 'Taper Legs', 'Hem Pants', 'Take In Waist', 'Shorten Sleeves'
        notes: String,
        charge: Number,
      },
    ],

    // Home measurement appointment reference (Slide 12)
    appointmentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },

    referenceImages: [{ type: String }],

    price: { type: Number, default: 0 },
    pricingBreakdown: {
      stitching: { type: Number, default: 0 },
      fabric: { type: Number, default: 0 },
      alteration: { type: Number, default: 0 },
      homeVisit: { type: Number, default: 0 },
      platformCommission15Pct: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },

    expectedCompletionDate: { type: Date },

    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'In Progress', 'Ready', 'Delivered', 'Cancelled', 'Disputed'],
      default: 'Pending',
    },

    payment: {
      method: { type: String, enum: ['razorpay', 'cod'], default: 'cod' },
      status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
      razorpayOrderId: String,
      razorpayPaymentId: String,
      razorpaySignature: String,
      amountPaid: Number,
      paidAt: Date,
    },

    // Dispute resolution
    dispute: {
      isDisputed: { type: Boolean, default: false },
      reason: String,
      resolution: String,
      resolvedAt: Date,
    },

    progressLog: [
      {
        status: String,
        note: String,
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);

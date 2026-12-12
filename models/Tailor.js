const mongoose = require('mongoose');

const tailorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },

    // Professional Summary
    professionalSummary: { type: String, default: '' },

    // Services Offered
    servicesOffered: [
      {
        type: String,
        enum: [
          'Custom Stitching',
          'Alterations',
          'Suits & Blazers',
          'Wedding Wear',
          'Women Clothing',
          'Kids Wear',
          'Fabric Sourcing',
          'Home Measurements',
          'Corporate Orders',
        ],
      },
    ],

    // Skills & Expertise
    skills: [{ type: String }],
    specialties: [{ type: String }], // e.g. Suits, Sarees, Blazers

    // Education & Training
    education: [
      {
        title: String,
        institution: String,
        year: Number,
      },
    ],

    // Equipment & Software
    equipment: [{ type: String }],

    // Certifications and Awards
    certifications: [
      {
        title: String,
        issuedBy: String,
        year: Number,
      },
    ],

    // Business details
    experienceYears: { type: Number, default: 0 },
    pricingNote: { type: String, default: '' },
    pricing: {
      customStitchingStartsAt: { type: Number, default: 450 },
      alterationsStartAt: { type: Number, default: 150 },
      consultationFee: { type: Number, default: 0 },
      fabricSourcingAvailable: { type: Boolean, default: true },
    },
    turnaroundDays: { type: Number, default: 4 },
    atHomeVisitAvailable: { type: Boolean, default: true },
    operatingHours: { type: String, default: '10:00 AM - 8:30 PM (Mon-Sat)' },
    workshopAddress: { type: String, default: '' },
    portfolio: [
      {
        title: String,
        category: String,
        imageUrl: String,
        description: String,
      },
    ],
    location: {
      area: String,
      city: String,
      state: String,
      pincode: String,
      lat: Number,
      lng: Number,
    },
    portfolioImages: [{ type: String }],
    completedOrdersCount: { type: Number, default: 120 },

    // Ratings (denormalized for quick display, backed by Review model)
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },

    isVerified: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

tailorSchema.index({ 'location.city': 1 });
tailorSchema.index({ servicesOffered: 1 });
tailorSchema.index({ ratingAverage: -1 });

module.exports = mongoose.model('Tailor', tailorSchema);


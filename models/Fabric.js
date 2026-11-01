const mongoose = require('mongoose');

const fabricSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['Cotton', 'Silk', 'Linen', 'Wool', 'Brocade', 'Khadi', 'Velvet'],
      required: true,
    },
    origin: { type: String, default: 'India' },
    pricePerMeter: { type: Number, required: true },
    widthInches: { type: Number, default: 58 },
    gsm: { type: Number, default: 160 },
    weave: { type: String, default: 'Plain' },
    colors: [
      {
        name: String,
        hex: String,
      },
    ],
    suitableGarments: [{ type: String }], // e.g. ['Suit', 'Shirt', 'Kurta', 'Blouse', 'Sherwani']
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    inStock: { type: Boolean, default: true },
    stockMeters: { type: Number, default: 100 },
    recommendedMeters: {
      shirt: { type: Number, default: 1.8 },
      suit: { type: Number, default: 3.5 },
      blazer: { type: Number, default: 2.0 },
      trouser: { type: Number, default: 1.3 },
      kurta: { type: Number, default: 2.5 },
      blouse: { type: Number, default: 0.9 },
      lehenga: { type: Number, default: 4.5 },
      sherwani: { type: Number, default: 3.8 },
    },
  },
  { timestamps: true }
);

fabricSchema.index({ category: 1, inStock: 1 });

module.exports = mongoose.model('Fabric', fabricSchema);

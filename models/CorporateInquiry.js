const mongoose = require('mongoose');

const corporateInquirySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    contactPerson: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    garmentType: {
      type: String,
      enum: ['Corporate Uniforms', 'Executive Blazers & Suits', 'Hospitality / Hotel Attire', 'School / College Uniforms', 'Industrial Workwear', 'Custom Event Merchandise'],
      required: true,
    },
    quantity: { type: Number, required: true },
    targetDate: { type: Date },
    estimatedBudget: { type: Number },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Received', 'Reviewing', 'Quotation Sent', 'Contract Signed', 'Archived'],
      default: 'Received',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CorporateInquiry', corporateInquirySchema);

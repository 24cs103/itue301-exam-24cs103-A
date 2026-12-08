const mongoose = require('mongoose');

function generateTrackingId() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SP-${year}-${rand}`;
}

function computeParcelCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true,
      default: generateTrackingId,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    originHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: true,
    },
    destinationCity: {
      type: String,
      required: true,
      trim: true,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0.1,
    },
    serviceType: {
      type: String,
      enum: ['standard', 'express'],
      required: true,
    },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
    charge: {
      type: Number,
    },
  },
  { timestamps: true }
);

parcelSchema.pre('save', function assignCharge(next) {
  if (this.charge === undefined || this.charge === null) {
    this.charge = computeParcelCharge(this.weightKg, this.serviceType);
  }
  next();
});

module.exports = mongoose.model('Parcel', parcelSchema);

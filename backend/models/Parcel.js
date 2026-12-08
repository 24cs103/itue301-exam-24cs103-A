const crypto = require('crypto');
const mongoose = require('mongoose');

function generateTrackingId() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SP-${year}-${suffix}`;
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
      required: true,
      unique: true,
      default: generateTrackingId,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer reference is required.'],
    },
    originHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub is required.'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required.'],
      trim: true,
      minlength: [2, 'Destination city must be at least 2 characters.'],
    },
    weightKg: {
      type: Number,
      required: [true, 'Parcel weight is required.'],
      min: [0.1, 'Weight must be at least 0.1 kg.'],
      max: [100, 'Weight cannot exceed 100 kg.'],
    },
    serviceType: {
      type: String,
      enum: {
        values: ['standard', 'express'],
        message: 'Service type must be standard or express.',
      },
      required: [true, 'Service type is required.'],
    },
    status: {
      type: String,
      enum: {
        values: [
          'booked',
          'in-transit',
          'out-for-delivery',
          'delivered',
          'cancelled',
        ],
        message: 'Invalid parcel status.',
      },
      default: 'booked',
    },
    charge: {
      type: Number,
      required: true,
      min: [0, 'Charge cannot be negative.'],
    },
  },
  { timestamps: true }
);

// Compound index for fast newest-first customer parcel history queries.
parcelSchema.index({ customer: 1, createdAt: -1 });

// Always compute charge server-side; never trust client-provided charges.
parcelSchema.pre('validate', function assignServerCharge(next) {
  if (
    this.isNew ||
    this.isModified('weightKg') ||
    this.isModified('serviceType')
  ) {
    if (
      Number.isFinite(Number(this.weightKg)) &&
      (this.serviceType === 'standard' || this.serviceType === 'express')
    ) {
      this.charge = computeParcelCharge(this.weightKg, this.serviceType);
    }
  }
  next();
});

const Parcel = mongoose.model('Parcel', parcelSchema);

module.exports = Parcel;
module.exports.computeParcelCharge = computeParcelCharge;
module.exports.generateTrackingId = generateTrackingId;

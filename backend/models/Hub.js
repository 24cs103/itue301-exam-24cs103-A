const mongoose = require('mongoose');

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required.'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Hub city is required.'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Hub code is required.'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hub', hubSchema);

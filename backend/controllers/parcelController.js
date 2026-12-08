const mongoose = require('mongoose');
const { parcelEvents } = require('../events/parcelEvents');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

const VALID_PARCEL_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const ALLOWED_STATUS_TRANSITIONS = {
  booked: ['in-transit'],
  'in-transit': ['out-for-delivery'],
  'out-for-delivery': ['delivered'],
  delivered: [],
  cancelled: [],
};

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed: a valid originHubId is required.',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub not found.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: `Origin hub "${hub.name}" is currently not operational.`,
      });
    }

    // Server-side charge & trackingId generation; ignore any client-supplied charge/status.
    const parcel = await Parcel.create({
      customer: req.user.id,
      originHub: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: Number(weightKg),
      serviceType,
    });

    parcelEvents.emit('parcel:booked', {
      trackingId: parcel.trackingId,
      customerId: req.user.id,
      destinationCity: parcel.destinationCity,
      charge: parcel.charge,
      serviceType: parcel.serviceType,
    });
    console.log(
      `[API RESPONSE] [POST /api/v1/parcels] [${new Date().toISOString()}] Tracking=${parcel.trackingId}`
    );

    return res.status(201).json({
      success: true,
      trackingId: parcel.trackingId,
      charge: parcel.charge,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customer: req.user.id })
      .populate('originHub', 'name city code isOperational')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel id format.',
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the parcel owner can cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Only booked parcels can be cancelled. Current status: ${parcel.status}.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    parcelEvents.emit('parcel:cancelled', {
      trackingId: parcel.trackingId,
      customerId: parcel.customer.toString(),
    });
    console.log(
      `[API RESPONSE] [PATCH /api/v1/parcels/:id/cancel] [${new Date().toISOString()}] Tracking=${parcel.trackingId}`
    );

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel id format.',
      });
    }

    const { status } = req.body || {};

    if (!VALID_PARCEL_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Validation failed: status must be one of ${VALID_PARCEL_STATUSES.join(', ')}.`,
      });
    }

    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[parcel.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${status}". Allowed next status: ${allowedNext.length ? allowedNext.join(', ') : 'none (terminal state)'}.`,
      });
    }

    const previousStatus = parcel.status;
    parcel.status = status;
    await parcel.save();

    parcelEvents.emit('parcel:statusUpdated', {
      trackingId: parcel.trackingId,
      customerId: parcel.customer.toString(),
      previousStatus,
      status: parcel.status,
    });
    console.log(
      `[API RESPONSE] [PATCH /api/v1/parcels/:id/status] [${new Date().toISOString()}] Tracking=${parcel.trackingId}`
    );

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
  ALLOWED_STATUS_TRANSITIONS,
};

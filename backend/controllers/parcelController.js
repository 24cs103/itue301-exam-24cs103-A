const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

const VALID_PARCEL_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed: originHubId is required.',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub not found.',
      });
    }

    const parcel = await Parcel.create({
      customer: req.user.id,
      originHub: originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: Number(weightKg),
      serviceType,
    });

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
    const parcels = await Parcel.find({ customer: req.user.id }).sort({
      createdAt: -1,
    });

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
        message: 'Only booked parcels can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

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

    parcel.status = status;
    await parcel.save();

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
};

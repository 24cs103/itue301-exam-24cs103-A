function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed: destinationCity must be a non-empty string.',
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    !Number.isFinite(parsedWeight) ||
    parsedWeight <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed: weightKg must be a valid positive number.',
    });
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed: serviceType must be standard or express.',
    });
  }

  return next();
}

module.exports = validateParcel;

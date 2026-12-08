export const BASE_CHARGE = 50;
export const RATE_PER_KG = 20;
export const EXPRESS_MULTIPLIER = 1.5;

export const ORIGIN_HUBS = [
  'Ahmedabad Central Hub',
  'Anand Dispatch Hub',
  'Vadodara Sorting Hub',
  'Surat Express Hub',
  'Mumbai Western Hub',
];

/**
 * Calculates estimated shipping charge directly from weight and service type.
 * Standard: 50 + 20 * weightKg
 * Express:  (50 + 20 * weightKg) * 1.5
 * Rounded to the nearest rupee.
 */
export function calculateEstimatedCharge(weightKg, serviceType = 'standard') {
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight <= 0) {
    return {
      weight: 0,
      baseCharge: BASE_CHARGE,
      weightCharge: 0,
      standardCharge: 0,
      expressSurcharge: 0,
      totalCharge: 0,
    };
  }

  const weightCharge = RATE_PER_KG * weight;
  const standardRaw = BASE_CHARGE + weightCharge;
  const isExpress = String(serviceType).toLowerCase() === 'express';
  const totalCharge = Math.round(
    isExpress ? standardRaw * EXPRESS_MULTIPLIER : standardRaw
  );
  const standardCharge = Math.round(standardRaw);
  const expressSurcharge = isExpress ? totalCharge - standardCharge : 0;

  return {
    weight,
    baseCharge: BASE_CHARGE,
    weightCharge: Math.round(weightCharge),
    standardCharge,
    expressSurcharge,
    totalCharge,
  };
}

export function formatRupees(amount) {
  const num = Math.round(Number(amount));
  if (!Number.isFinite(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN')}`;
}

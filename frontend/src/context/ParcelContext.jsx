import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { calculateEstimatedCharge } from '../utils/pricing';

/**
 * Temporary frontend-only demo parcel dataset for Task 1.
 * API integration is deferred to Task 2.
 */
const DEMO_PARCELS = [
  {
    trackingId: 'SP-2026-4812',
    originHub: 'Anand Dispatch Hub',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: calculateEstimatedCharge(2, 'express').totalCharge,
    customerName: 'Aarav Patel',
  },
  {
    trackingId: 'SP-2026-3904',
    originHub: 'Ahmedabad Central Hub',
    destinationCity: 'Bengaluru',
    weightKg: 4,
    serviceType: 'standard',
    status: 'in-transit',
    charge: calculateEstimatedCharge(4, 'standard').totalCharge,
    customerName: 'Aarav Patel',
  },
  {
    trackingId: 'SP-2026-3120',
    originHub: 'Vadodara Sorting Hub',
    destinationCity: 'New Delhi',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: calculateEstimatedCharge(1.5, 'express').totalCharge,
    customerName: 'Meera Desai',
  },
  {
    trackingId: 'SP-2026-2745',
    originHub: 'Surat Express Hub',
    destinationCity: 'Pune',
    weightKg: 3,
    serviceType: 'standard',
    status: 'delivered',
    charge: calculateEstimatedCharge(3, 'standard').totalCharge,
    customerName: 'Karan Mehta',
  },
  {
    trackingId: 'SP-2026-1988',
    originHub: 'Ahmedabad Central Hub',
    destinationCity: 'Jaipur',
    weightKg: 2.5,
    serviceType: 'standard',
    status: 'cancelled',
    charge: calculateEstimatedCharge(2.5, 'standard').totalCharge,
    customerName: 'Neha Joshi',
  },
];

const ParcelContext = createContext(null);

export function ParcelProvider({ children }) {
  const [parcels, setParcels] = useState(DEMO_PARCELS);

  const addDemoParcel = useCallback(
    ({ originHub, destinationCity, weightKg, serviceType, customerName }) => {
      const numericWeight = Number(weightKg);
      const { totalCharge } = calculateEstimatedCharge(
        numericWeight,
        serviceType
      );
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const created = {
        trackingId: `SP-2026-${randomCode}`,
        originHub,
        destinationCity: String(destinationCity || '').trim(),
        weightKg: numericWeight,
        serviceType: serviceType === 'express' ? 'express' : 'standard',
        status: 'booked',
        charge: totalCharge,
        customerName: customerName || 'Demo Customer',
      };

      setParcels((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const cancelParcel = useCallback((trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId && parcel.status === 'booked'
          ? { ...parcel, status: 'cancelled' }
          : parcel
      )
    );
  }, []);

  const updateParcelStatus = useCallback((trackingId, nextStatus) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: nextStatus }
          : parcel
      )
    );
  }, []);

  const resetDemoParcels = useCallback(() => {
    setParcels(DEMO_PARCELS);
  }, []);

  const value = useMemo(
    () => ({
      parcels,
      addDemoParcel,
      cancelParcel,
      updateParcelStatus,
      resetDemoParcels,
    }),
    [parcels, addDemoParcel, cancelParcel, updateParcelStatus, resetDemoParcels]
  );

  return (
    <ParcelContext.Provider value={value}>{children}</ParcelContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useParcels() {
  const context = useContext(ParcelContext);
  if (!context) {
    throw new Error('useParcels must be used inside ParcelProvider');
  }
  return context;
}

export default ParcelContext;

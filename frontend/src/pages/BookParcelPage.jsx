import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useParcels } from '../context/ParcelContext';
import {
  BASE_CHARGE,
  EXPRESS_MULTIPLIER,
  ORIGIN_HUBS,
  RATE_PER_KG,
  calculateEstimatedCharge,
  formatRupees,
} from '../utils/pricing';

const POPULAR_CITIES = [
  'Ahmedabad',
  'Mumbai',
  'Bengaluru',
  'New Delhi',
  'Pune',
  'Surat',
  'Vadodara',
  'Chennai',
];

function BookParcelPage() {
  const { customer } = useAuth();
  const { addDemoParcel } = useParcels();

  const [originHub, setOriginHub] = useState(ORIGIN_HUBS[0]);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [errors, setErrors] = useState({});
  const [bookingSummary, setBookingSummary] = useState(null);

  // Calculated directly during render (not stored in separate useState).
  const chargeBreakdown = calculateEstimatedCharge(weightKg, serviceType);
  const isExpress = serviceType === 'express';

  const validateForm = () => {
    const nextErrors = {};
    const trimmedCity = destinationCity.trim();
    const numericWeight = Number(weightKg);

    if (!originHub) {
      nextErrors.originHub = 'Please select an origin hub.';
    }
    if (!trimmedCity) {
      nextErrors.destinationCity = 'Please enter a destination city.';
    } else if (trimmedCity.length < 2) {
      nextErrors.destinationCity =
        'Destination city must be at least 2 characters.';
    }

    if (weightKg === '' || !Number.isFinite(numericWeight)) {
      nextErrors.weightKg = 'Please enter a valid parcel weight.';
    } else if (numericWeight <= 0) {
      nextErrors.weightKg = 'Weight must be greater than 0 kg.';
    } else if (numericWeight > 100) {
      nextErrors.weightKg = 'Maximum supported parcel weight is 100 kg.';
    }

    if (serviceType !== 'standard' && serviceType !== 'express') {
      nextErrors.serviceType = 'Please choose a valid service type.';
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const createdParcel = addDemoParcel({
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: Number(weightKg),
      serviceType,
      customerName: customer?.name,
    });

    setBookingSummary(createdParcel);
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Shipment Booking</span>
          <h1>Book a Parcel</h1>
          <p>
            Select your origin hub, destination city, weight, and service tier
            for an instant live charge calculation.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-secondary">
          View My Parcels
        </Link>
      </div>

      {bookingSummary && (
        <div className="card booking-confirmation" role="status">
          <div className="booking-confirmation__header">
            <div>
              <span className="badge badge-express">Booking Confirmed (Demo)</span>
              <h2>Parcel {bookingSummary.trackingId}</h2>
            </div>
            <Link to="/my-parcels" className="btn btn-primary btn-sm">
              Track in My Parcels
            </Link>
          </div>

          <div className="booking-confirmation__grid">
            <div>
              <span>Origin Hub</span>
              <strong>{bookingSummary.originHub}</strong>
            </div>
            <div>
              <span>Destination City</span>
              <strong>{bookingSummary.destinationCity}</strong>
            </div>
            <div>
              <span>Weight</span>
              <strong>{bookingSummary.weightKg} kg</strong>
            </div>
            <div>
              <span>Service Type</span>
              <strong>
                {bookingSummary.serviceType === 'express'
                  ? 'Express (1.5×)'
                  : 'Standard'}
              </strong>
            </div>
            <div>
              <span>Total Charge</span>
              <strong>{formatRupees(bookingSummary.charge)}</strong>
            </div>
          </div>
        </div>
      )}

      <div className="booking-grid">
        <form onSubmit={handleSubmit} className="card form-stack" noValidate>
          <div className="card__header">
            <h2>Parcel Details</h2>
            <p>
              All fields are validated locally. Backend booking submission will
              be wired in Task 2.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {ORIGIN_HUBS.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
                </option>
              ))}
            </select>
            {errors.originHub && (
              <span className="field-error">{errors.originHub}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="destination-city">Destination City</label>
              <input
                id="destination-city"
                type="text"
                list="swiftparcel-cities"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                required
              />
              <datalist id="swiftparcel-cities">
                {POPULAR_CITIES.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
              {errors.destinationCity && (
                <span className="field-error">{errors.destinationCity}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="parcel-weight">Weight (kg)</label>
              <input
                id="parcel-weight"
                type="number"
                min="0.1"
                max="100"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="Enter weight in kg"
                required
              />
              {errors.weightKg && (
                <span className="field-error">{errors.weightKg}</span>
              )}
            </div>
          </div>

          <div className="form-field">
            <label>Service Type</label>
            <div
              className="service-toggle"
              role="radiogroup"
              aria-label="Service type"
            >
              <button
                type="button"
                role="radio"
                aria-checked={serviceType === 'standard'}
                className={`service-option ${
                  serviceType === 'standard' ? 'is-selected' : ''
                }`}
                onClick={() => setServiceType('standard')}
              >
                <strong>Standard</strong>
                <span>₹50 + ₹20/kg</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={serviceType === 'express'}
                className={`service-option ${
                  serviceType === 'express' ? 'is-selected' : ''
                }`}
                onClick={() => setServiceType('express')}
              >
                <strong>Express</strong>
                <span>1.5× priority multiplier</span>
              </button>
            </div>
            {errors.serviceType && (
              <span className="field-error">{errors.serviceType}</span>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Book Parcel
            </button>
          </div>
        </form>

        <aside className="card tariff-card" aria-live="polite">
          <div className="card__header">
            <div className="tariff-card__title-row">
              <h2>Booking Summary</h2>
              {isExpress && <span className="badge badge-express">EXPRESS</span>}
            </div>
            <p>
              Standard: ₹{BASE_CHARGE} + ₹{RATE_PER_KG} × kg · Express:{' '}
              {EXPRESS_MULTIPLIER}×
            </p>
          </div>

          <dl className="tariff-breakdown">
            <div className="tariff-row">
              <dt>Origin Hub</dt>
              <dd>{originHub || '—'}</dd>
            </div>
            <div className="tariff-row">
              <dt>Destination City</dt>
              <dd>{destinationCity.trim() || 'Not entered'}</dd>
            </div>
            <div className="tariff-row">
              <dt>Base Charge</dt>
              <dd>{formatRupees(chargeBreakdown.weight > 0 ? BASE_CHARGE : 0)}</dd>
            </div>
            <div className="tariff-row">
              <dt>
                Weight Fee ({chargeBreakdown.weight} kg × ₹{RATE_PER_KG})
              </dt>
              <dd>{formatRupees(chargeBreakdown.weightCharge)}</dd>
            </div>
            <div className="tariff-row">
              <dt>Standard Subtotal</dt>
              <dd>{formatRupees(chargeBreakdown.standardCharge)}</dd>
            </div>
            {isExpress && (
              <div className="tariff-row tariff-row--accent">
                <dt>Express Multiplier ({EXPRESS_MULTIPLIER}×)</dt>
                <dd>+{formatRupees(chargeBreakdown.expressSurcharge)}</dd>
              </div>
            )}
          </dl>

          <div className="tariff-total">
            <span>Estimated Charge</span>
            <strong>{formatRupees(chargeBreakdown.totalCharge)}</strong>
          </div>

          <p className="tariff-note">
            Rounded to the nearest rupee (e.g. 2 kg express = ₹135).
          </p>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;

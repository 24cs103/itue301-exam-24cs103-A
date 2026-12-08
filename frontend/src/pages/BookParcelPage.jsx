import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../utils/api';
import {
  BASE_CHARGE,
  EXPRESS_MULTIPLIER,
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
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchHubs() {
      setHubsLoading(true);
      setHubsError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/hubs`, {
          method: 'GET',
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const hubList = Array.isArray(data)
          ? data
          : Array.isArray(data?.hubs)
            ? data.hubs
            : Array.isArray(data?.data)
              ? data.data
              : [];

        setHubs(hubList);
        if (hubList.length > 0) {
          setOriginHubId(hubList[0]._id || hubList[0].id || '');
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        setHubsError('Unable to load origin hubs from server.');
      } finally {
        if (!controller.signal.aborted) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();

    return () => {
      controller.abort();
    };
  }, []);

  // Calculated directly during render (not stored in separate useState).
  const chargeBreakdown = calculateEstimatedCharge(weightKg, serviceType);
  const isExpress = serviceType === 'express';

  const selectedHub = hubs.find(
    (hub) => (hub._id || hub.id) === originHubId
  );

  const validateForm = () => {
    const nextErrors = {};
    const trimmedCity = destinationCity.trim();
    const numericWeight = Number(weightKg);

    if (!originHubId) {
      nextErrors.originHubId = 'Please select a valid origin hub.';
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          payload?.message ||
            payload?.error ||
            'Unable to book parcel. Please try again.'
        );
      }

      const createdParcel = payload?.parcel || payload?.data || payload;
      setBookingResult({
        trackingId: createdParcel?.trackingId,
        destinationCity:
          createdParcel?.destinationCity || destinationCity.trim(),
        weightKg: createdParcel?.weightKg ?? Number(weightKg),
        serviceType: createdParcel?.serviceType || serviceType,
        charge: createdParcel?.charge,
        originHubName: selectedHub?.name || originHubId,
      });
    } catch (err) {
      setSubmitError(
        err.message || 'Unable to book parcel. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Shipment Booking</span>
          <h1>Book a Parcel</h1>
          <p>
            Select an origin hub, destination city, weight, and service tier for
            an instant live charge estimate.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-secondary">
          View My Parcels
        </Link>
      </div>

      {bookingResult && (
        <div className="card booking-confirmation" role="status">
          <div className="booking-confirmation__header">
            <div>
              <span className="badge badge-express">Booking Confirmed</span>
              <h2>Tracking ID: {bookingResult.trackingId}</h2>
            </div>
            <Link to="/my-parcels" className="btn btn-primary btn-sm">
              Track in My Parcels
            </Link>
          </div>

          <div className="booking-confirmation__grid">
            <div>
              <span>Origin Hub</span>
              <strong>{bookingResult.originHubName}</strong>
            </div>
            <div>
              <span>Destination City</span>
              <strong>{bookingResult.destinationCity}</strong>
            </div>
            <div>
              <span>Weight</span>
              <strong>{bookingResult.weightKg} kg</strong>
            </div>
            <div>
              <span>Service Type</span>
              <strong>
                {bookingResult.serviceType === 'express'
                  ? 'Express (1.5×)'
                  : 'Standard'}
              </strong>
            </div>
            <div>
              <span>Server Charge</span>
              <strong>
                {bookingResult.charge !== undefined
                  ? formatRupees(bookingResult.charge)
                  : 'Confirmed by server'}
              </strong>
            </div>
          </div>
        </div>
      )}

      {submitError && (
        <div className="alert alert-error" role="alert">
          {submitError}
        </div>
      )}

      <div className="booking-grid">
        <form onSubmit={handleSubmit} className="card form-stack" noValidate>
          <div className="card__header">
            <h2>Parcel Details</h2>
            <p>
              Origin hubs are loaded from <code>GET /api/v1/hubs</code> and
              bookings submit to <code>POST /api/v1/parcels</code>.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
            >
              {hubsLoading ? (
                <option value="">Loading origin hubs…</option>
              ) : hubs.length === 0 ? (
                <option value="">No origin hubs available</option>
              ) : (
                hubs.map((hub) => {
                  const id = hub._id || hub.id;
                  const label = hub.city ? `${hub.name} (${hub.city})` : hub.name;
                  return (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  );
                })
              )}
            </select>
            {hubsError && <span className="field-error">{hubsError}</span>}
            {errors.originHubId && (
              <span className="field-error">{errors.originHubId}</span>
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
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Submitting Booking…' : 'Book Parcel'}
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
              <dd>{selectedHub?.name || 'Not selected'}</dd>
            </div>
            <div className="tariff-row">
              <dt>Destination City</dt>
              <dd>{destinationCity.trim() || 'Not entered'}</dd>
            </div>
            <div className="tariff-row">
              <dt>Base Charge</dt>
              <dd>
                {formatRupees(chargeBreakdown.weight > 0 ? BASE_CHARGE : 0)}
              </dd>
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
            Estimate only — final charge and tracking ID are issued by the
            server on booking confirmation.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;

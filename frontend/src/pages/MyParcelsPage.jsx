import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../utils/api';
import { formatRupees } from '../utils/pricing';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/parcels/my`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const parcelList = Array.isArray(data)
          ? data
          : Array.isArray(data?.parcels)
            ? data.parcels
            : Array.isArray(data?.data)
              ? data.data
              : [];

        setParcels(parcelList);
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();

    return () => {
      controller.abort();
    };
  }, [token, logout, navigate]);

  const handleCancelParcel = async (parcelId) => {
    if (!parcelId || cancellingId) return;
    setCancelError('');
    setCancellingId(parcelId);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/parcels/${parcelId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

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
            'Unable to cancel parcel. Please try again.'
        );
      }

      const updatedParcel = payload?.parcel || payload?.data || payload;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === parcelId
            ? { ...parcel, ...updatedParcel, status: updatedParcel?.status || 'cancelled' }
            : parcel
        )
      );
    } catch (err) {
      setCancelError(
        err.message || 'Unable to cancel parcel. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Derive filtered parcels during render without refetching.
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const expressCount = parcels.filter(
    (p) => p.serviceType === 'express'
  ).length;
  const totalCharge = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + Number(p.charge || 0), 0);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Customer Shipments</span>
          <h1>My Parcels</h1>
          <p>
            View booked and in-transit parcels fetched from the SwiftParcel API.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book Parcel
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card__label">Total Parcels</span>
          <strong className="stat-card__value">{parcels.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Booked (Cancellable)</span>
          <strong className="stat-card__value">{bookedCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Express Shipments</span>
          <strong className="stat-card__value">{expressCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Active Tariff Total</span>
          <strong className="stat-card__value">
            {formatRupees(totalCharge)}
          </strong>
        </div>
      </div>

      <div className="toolbar">
        <div className="form-field toolbar-filter-select">
          <label htmlFor="status-filter">Filter by Status</label>
          <select
            id="status-filter"
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {cancelError && (
        <div className="alert alert-error" role="alert">
          {cancelError}
        </div>
      )}

      {loading ? (
        <div className="card loading-panel" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <span>Loading your parcels…</span>
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <h3>No parcels found</h3>
          <p>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : 'No parcels match the selected status filter.'}
          </p>
          <Link to="/book" className="btn btn-primary">
            Book a Parcel
          </Link>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={() => handleCancelParcel(parcel._id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;

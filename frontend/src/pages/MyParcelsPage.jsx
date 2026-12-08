import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useParcels } from '../context/ParcelContext';
import { formatRupees } from '../utils/pricing';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

function MyParcelsPage() {
  const { parcels, cancelParcel } = useParcels();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredParcels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return parcels.filter((parcel) => {
      const matchesStatus =
        statusFilter === 'all' || parcel.status === statusFilter;
      const matchesQuery =
        !query ||
        parcel.trackingId.toLowerCase().includes(query) ||
        parcel.destinationCity.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [parcels, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const bookedCount = parcels.filter((p) => p.status === 'booked').length;
    const expressCount = parcels.filter(
      (p) => p.serviceType === 'express'
    ).length;
    const totalCharge = parcels
      .filter((p) => p.status !== 'cancelled')
      .reduce((sum, p) => sum + Number(p.charge || 0), 0);

    return {
      total: parcels.length,
      booked: bookedCount,
      express: expressCount,
      totalCharge,
    };
  }, [parcels]);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Temporary Demo Dataset (Task 1)</span>
          <h1>My Parcels</h1>
          <p>
            Inspect parcel statuses, express tags, and cancel booked shipments.
            Backend API sync will be connected in Task 2.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book Parcel
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card__label">Total Parcels</span>
          <strong className="stat-card__value">{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Booked (Cancellable)</span>
          <strong className="stat-card__value">{stats.booked}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Express Shipments</span>
          <strong className="stat-card__value">{stats.express}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Active Tariff Total</span>
          <strong className="stat-card__value">
            {formatRupees(stats.totalCharge)}
          </strong>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-pills" role="tablist" aria-label="Filter parcels">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`filter-pill ${
                statusFilter === tab.key ? 'is-active' : ''
              }`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tracking ID or destination city..."
          aria-label="Search parcels"
        />
      </div>

      {filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <h3>No parcels found</h3>
          <p>Clear your active filters or book a new parcel.</p>
          <Link to="/book" className="btn btn-primary">
            Book a Parcel
          </Link>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={cancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;

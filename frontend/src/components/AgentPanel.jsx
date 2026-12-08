import { useMemo, useState } from 'react';
import ParcelCard from './ParcelCard';
import { useAuth } from '../context/AuthContext';
import { useParcels } from '../context/ParcelContext';
import { formatRupees } from '../utils/pricing';

const STATUS_OPTIONS = [
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

function AgentPanel() {
  const { customer } = useAuth();
  const { parcels, cancelParcel, updateParcelStatus, resetDemoParcels } =
    useParcels();
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredParcels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return parcels.filter((parcel) => {
      const matchesStatus =
        statusFilter === 'all' || parcel.status === statusFilter;
      const matchesService =
        serviceFilter === 'all' || parcel.serviceType === serviceFilter;
      const matchesQuery =
        !query ||
        parcel.trackingId.toLowerCase().includes(query) ||
        parcel.destinationCity.toLowerCase().includes(query) ||
        (parcel.originHub || '').toLowerCase().includes(query) ||
        (parcel.customerName || '').toLowerCase().includes(query);
      return matchesStatus && matchesService && matchesQuery;
    });
  }, [parcels, statusFilter, serviceFilter, searchQuery]);

  const metrics = useMemo(() => {
    const booked = parcels.filter((p) => p.status === 'booked').length;
    const active = parcels.filter(
      (p) => p.status === 'in-transit' || p.status === 'out-for-delivery'
    ).length;
    const delivered = parcels.filter((p) => p.status === 'delivered').length;
    const revenue = parcels
      .filter((p) => p.status !== 'cancelled')
      .reduce((sum, p) => sum + Number(p.charge || 0), 0);

    return {
      total: parcels.length,
      booked,
      active,
      delivered,
      revenue,
    };
  }, [parcels]);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Agent Operations Workspace</span>
          <h1>Courier Agent Panel</h1>
          <p>
            Signed in as <strong>{customer?.name || 'Courier Agent'}</strong>.
            Manage dispatch queues and update parcel transit statuses.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={resetDemoParcels}
        >
          Reset Demo Dataset
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card__label">Total Parcels</span>
          <strong className="stat-card__value">{metrics.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Booked</span>
          <strong className="stat-card__value">{metrics.booked}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">In Transit / Out</span>
          <strong className="stat-card__value">{metrics.active}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Delivered</span>
          <strong className="stat-card__value">{metrics.delivered}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Active Tariff Total</span>
          <strong className="stat-card__value">
            {formatRupees(metrics.revenue)}
          </strong>
        </div>
      </div>

      <div className="toolbar toolbar--agent">
        <div className="toolbar__selects">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by service type"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
          >
            <option value="all">All Services</option>
            <option value="express">Express</option>
            <option value="standard">Standard</option>
          </select>
        </div>

        <input
          type="search"
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tracking ID, hub, city, or customer..."
          aria-label="Search agent parcels"
        />
      </div>

      {filteredParcels.length === 0 ? (
        <div className="card empty-state">
          <h3>No parcels match the selected filters</h3>
          <p>Adjust your search or status filters to inspect shipments.</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <div key={parcel.trackingId} className="agent-parcel-item">
              <ParcelCard
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={cancelParcel}
              />
              <div className="agent-parcel-controls">
                <div className="agent-parcel-meta">
                  <span>Origin: {parcel.originHub}</span>
                  <span>Sender: {parcel.customerName}</span>
                </div>
                <div className="agent-status-control">
                  <label htmlFor={`agent-status-${parcel.trackingId}`}>
                    Update Status
                  </label>
                  <select
                    id={`agent-status-${parcel.trackingId}`}
                    value={parcel.status}
                    onChange={(e) =>
                      updateParcelStatus(parcel.trackingId, e.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default AgentPanel;

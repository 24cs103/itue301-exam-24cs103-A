import { formatRupees } from '../utils/pricing';

const STATUS_COLOR_MAP = {
  booked: {
    label: 'Booked',
    color: 'blue',
    background: '#eff6ff',
    text: '#1d4ed8',
    border: '#bfdbfe',
  },
  'in-transit': {
    label: 'In Transit',
    color: 'orange',
    background: '#fff7ed',
    text: '#c2410c',
    border: '#fed7aa',
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    color: 'purple',
    background: '#f3e8ff',
    text: '#7e22ce',
    border: '#d8b4fe',
  },
  delivered: {
    label: 'Delivered',
    color: 'green',
    background: '#ecfdf5',
    text: '#047857',
    border: '#a7f3d0',
  },
  cancelled: {
    label: 'Cancelled',
    color: 'grey',
    background: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1',
  },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const normalizedStatus = String(status || 'booked').toLowerCase();
  const normalizedService = String(serviceType || 'standard').toLowerCase();
  const isExpress = normalizedService === 'express';
  const isBooked = normalizedStatus === 'booked';

  const statusStyle = STATUS_COLOR_MAP[normalizedStatus] || STATUS_COLOR_MAP.booked;

  return (
    <article className="parcel-card" data-status={normalizedStatus}>
      <div className="parcel-card__header">
        <div className="parcel-card__id-group">
          <span className="parcel-card__label">Tracking ID</span>
          <h3 className="parcel-card__tracking-id">{trackingId}</h3>
        </div>

        <div className="parcel-card__badges">
          {isExpress && <span className="badge badge-express">EXPRESS</span>}
          <span
            className="badge"
            data-color={statusStyle.color}
            style={{
              backgroundColor: statusStyle.background,
              color: statusStyle.text,
              borderColor: statusStyle.border,
            }}
          >
            {statusStyle.label}
          </span>
        </div>
      </div>

      <div className="parcel-card__body">
        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">Destination</span>
          <span className="parcel-card__metric-value">{destinationCity}</span>
        </div>

        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">Weight</span>
          <span className="parcel-card__metric-value">{weightKg} kg</span>
        </div>

        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">Service Type</span>
          <span className="parcel-card__metric-value">
            {isExpress ? 'Express' : 'Standard'}
          </span>
        </div>

        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">Charge</span>
          <span className="parcel-card__metric-value parcel-card__charge">
            {formatRupees(charge)}
          </span>
        </div>
      </div>

      {isBooked && typeof onCancel === 'function' && (
        <div className="parcel-card__footer">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;

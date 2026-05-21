'use client';

import { BsGeoAlt, BsOutlet, BsStarFill } from 'react-icons/bs';
import { MdChevronRight, MdDirections } from 'react-icons/md';

const STATUS_COLORS = {
  available: '#16a34a',
  occupied: '#ea580c',
  maintenance: '#64748b',
  closed: '#dc2626',
};

export default function StationCard({ station, onViewClick, onBookClick, onDirectionsClick }) {
  const isBookable = !['maintenance', 'closed'].includes(station.status);

  return (
    <article className="cs-station-card">
      <div className="cs-card-img-wrapper" style={{ background: '#e2e8f0' }}>
        {station.image ? (
          <img
            src={station.image}
            alt={station.name}
            className="cs-card-img"
            onError={(event) => { event.currentTarget.style.display = 'none'; }}
          />
        ) : null}
      </div>

      <div className="cs-card-content">
        <div className="cs-card-header">
          <h3 className="cs-card-title">{station.name}</h3>
          <span className="cs-card-city">{station.city}</span>
        </div>

        <div className="cs-card-rating-row">
          <div className="cs-stars">
            {[1, 2, 3, 4, 5].map((value) => <BsStarFill key={value} className="cs-star-icon" />)}
          </div>
          <span className="cs-reviews-text">{station.reviews.toLocaleString()} reviews</span>
          <span className="cs-separator">|</span>
          <span className="cs-status-text" style={{ color: STATUS_COLORS[station.status] || '#475569' }}>
            {station.statusLabel}
          </span>
        </div>

        <div className="cs-card-distance">
          <BsGeoAlt className="cs-distance-icon" />
          <span>{station.distanceLabel}</span>
        </div>

        <div className="cs-card-chips">
          <span className="cs-data-chip">{station.availableChargers}/{station.chargers} available</span>
          <span className="cs-data-chip">{station.chargingSpeedLabel.replace('Ultrafast', 'Ultra Fast')}</span>
          {station.connectorTypes.slice(0, 2).map((type) => (
            <span key={type} className="cs-data-chip connector">{type}</span>
          ))}
        </div>

        <div className="cs-card-footer">
          <div className="cs-chargers-info">
            <span className="cs-charger-circle-icon"><BsOutlet /></span>
            <span className="cs-chargers-text">{station.chargers} chargers</span>
            <MdChevronRight className="cs-chevron-icon" />
          </div>

          <div className="cs-card-actions">
            <button type="button" className="cs-btn-view" onClick={() => onViewClick?.(station)}>View</button>
            <button type="button" className="cs-btn-view icon" onClick={() => onDirectionsClick?.(station)} title="Directions">
              <MdDirections />
            </button>
            <button
              type="button"
              className="cs-btn-book"
              onClick={() => onBookClick?.(station)}
              disabled={!isBookable}
              title={isBookable ? 'Book this station' : 'This station is currently unavailable for booking'}
            >
              {isBookable ? 'Book' : 'Unavailable'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

'use client';

import { useEffect } from 'react';
import {
  MdClose,
  MdDirections,
  MdLocationOn,
  MdAccessTime,
  MdBolt,
  MdEvStation,
  MdOutlineStar,
} from 'react-icons/md';

const STATUS_LABELS = {
  available: 'Available',
  occupied: 'Occupied',
  maintenance: 'Maintenance',
  closed: 'Closed',
};

export default function StationModal({ station, onClose, onDirections, onBook }) {
  useEffect(() => {
    if (!station) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, station]);

  if (!station) {
    return null;
  }

  const statusLabel = STATUS_LABELS[station.status] || 'Station';
  const isBookable = !['maintenance', 'closed'].includes(station.status);

  return (
    <div className="station-modal-shell">
      <div
        className="station-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="station-modal-title"
      >
        <button
          type="button"
          className="station-modal-close"
          onClick={onClose}
          aria-label="Close station details"
        >
          <MdClose />
        </button>

        <div
          className="station-modal-hero"
          style={{ backgroundImage: `linear-gradient(180deg, rgba(15, 23, 42, 0.04), rgba(15, 23, 42, 0.58)), url(${station.image})` }}
        >
          <div className="station-modal-hero-top">
            <span className={`station-modal-status ${station.status}`}>{statusLabel}</span>
            <span className="station-modal-rating">
              <MdOutlineStar />
              {station.rating.toFixed(1)}
            </span>
          </div>

          <div className="station-modal-hero-copy">
            <div className="station-modal-eyebrow">Charging station</div>
            <h2 id="station-modal-title" className="station-modal-title">{station.name}</h2>
            <p className="station-modal-address">
              <MdLocationOn />
              {station.address}
            </p>
          </div>
        </div>

        <div className="station-modal-body">
          <div className="station-modal-metrics">
            <div className="station-metric-card">
              <span className="station-metric-label">Distance</span>
              <span className="station-metric-value">{station.distanceLabel || 'Browse map'}</span>
            </div>
            <div className="station-metric-card">
              <span className="station-metric-label">Chargers</span>
              <span className="station-metric-value">{station.chargers} active bays</span>
            </div>
            <div className="station-metric-card">
              <span className="station-metric-label">Reviews</span>
              <span className="station-metric-value">{station.reviews.toLocaleString()}</span>
            </div>
          </div>

          <div className="station-modal-section-grid">
            <div className="station-modal-panel">
              <div className="station-panel-title">Quick info</div>
              <div className="station-info-list">
                <div className="station-info-item">
                  <span className="station-info-icon"><MdAccessTime /></span>
                  <div>
                    <div className="station-info-label">Availability window</div>
                    <div className="station-info-value">{station.hours || '24/7 access'}</div>
                  </div>
                </div>
                <div className="station-info-item">
                  <span className="station-info-icon"><MdBolt /></span>
                  <div>
                    <div className="station-info-label">Charging speed</div>
                    <div className="station-info-value">{station.chargingSpeedLabel?.replace('Ultrafast', 'Ultra Fast') || 'Charging details available on site'}</div>
                  </div>
                </div>
                <div className="station-info-item">
                  <span className="station-info-icon"><MdEvStation /></span>
                  <div>
                    <div className="station-info-label">Availability</div>
                    <div className="station-info-value">{station.availableChargers}/{station.chargers} chargers available</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="station-modal-panel">
              <div className="station-panel-title">About this stop</div>
              <p className="station-panel-text">
                {station.description || 'No station notes are available yet.'}
              </p>

              <div className="station-panel-subtitle">Amenities</div>
              <div className="station-tag-row">
                {station.amenities?.length ? station.amenities.map((amenity) => (
                  <span key={amenity} className="station-tag">{amenity}</span>
                )) : (
                  <span className="station-panel-text muted">No amenities listed yet.</span>
                )}
              </div>
            </div>
          </div>

          <div className="station-modal-panel">
            <div className="station-panel-title">Connectors</div>
            <div className="station-connector-list">
              {station.connectorTypes?.map((type) => (
                <div key={type} className="station-connector-item">
                  <span className="station-connector-dot" />
                  <span>{type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="station-modal-footer">
          <button type="button" className="station-modal-btn secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="station-modal-btn secondary"
            onClick={() => onBook?.(station)}
            disabled={!isBookable}
            title={isBookable ? 'Book this station' : 'This station is currently unavailable for booking'}
          >
            {isBookable ? 'Book' : 'Unavailable'}
          </button>
          <button type="button" className="station-modal-btn primary" onClick={() => onDirections?.(station)}>
            <MdDirections />
            Directions
          </button>
        </div>
      </div>
    </div>
  );
}

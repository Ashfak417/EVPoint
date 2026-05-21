'use client';

import { useEffect } from 'react';
import { MdAccessTime, MdBolt, MdClose, MdDirections, MdEvStation, MdLocationOn } from 'react-icons/md';
import { BsStarFill, BsOutlet } from 'react-icons/bs';

const STATUS_COLORS = {
  available: '#16a34a',
  occupied: '#ea580c',
  maintenance: '#64748b',
  closed: '#dc2626',
};

export default function StationModal({ station, onClose, onBook, onDirections }) {
  const isBookable = station ? !['maintenance', 'closed'].includes(station.status) : false;

  useEffect(() => {
    if (!station) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, station]);

  if (!station) {
    return null;
  }

  return (
    <div className="cs-modal-overlay" onClick={onClose} role="presentation">
      <div className="cs-modal-content" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="cs-modal-close" onClick={onClose} aria-label="Close station details">
          <MdClose />
        </button>

        <div className="cs-modal-header-img" style={{ backgroundImage: `url(${station.image})` }}>
          <div className="cs-modal-status-badge" style={{ backgroundColor: STATUS_COLORS[station.status] || '#4f46e5' }}>
            {station.statusLabel}
          </div>
        </div>

        <div className="cs-modal-body">
          <h2 className="cs-modal-title">{station.name}</h2>

          <div className="cs-modal-rating">
            <div className="cs-stars">
              {[1, 2, 3, 4, 5].map((value) => <BsStarFill key={value} className="cs-star-icon" />)}
            </div>
            <span className="cs-reviews-text">{station.reviews.toLocaleString()} reviews</span>
          </div>

          <div className="cs-modal-info-grid">
            <div className="cs-info-item">
              <MdLocationOn className="cs-info-icon" />
              <span>{station.address}</span>
            </div>
            <div className="cs-info-item">
              <MdAccessTime className="cs-info-icon" />
              <span>{station.hours}</span>
            </div>
            <div className="cs-info-item">
              <MdBolt className="cs-info-icon" />
              <span>{station.chargingSpeedLabel.replace('Ultrafast', 'Ultra Fast')}</span>
            </div>
            <div className="cs-info-item">
              <MdEvStation className="cs-info-icon" />
              <span>{station.availableChargers}/{station.chargers} chargers available</span>
            </div>
          </div>

          <div className="cs-modal-section">
            <h3 className="cs-section-title">About</h3>
            <p className="cs-section-text">{station.description}</p>
          </div>

          <div className="cs-modal-section">
            <h3 className="cs-section-title">Amenities</h3>
            <div className="cs-amenities-tags">
              {station.amenities.map((amenity) => (
                <span key={amenity} className="cs-amenity-tag">{amenity}</span>
              ))}
            </div>
          </div>

          <div className="cs-modal-section">
            <h3 className="cs-section-title">Connectors</h3>
            <div className="cs-chargers-list">
              {station.connectorTypes.map((type) => (
                <div key={type} className="cs-charger-type-item">
                  <BsOutlet className="cs-charger-icon" />
                  <span>{type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="cs-modal-footer">
          <button type="button" className="cs-btn-view" onClick={onClose}>Close</button>
          <button type="button" className="cs-btn-view icon" onClick={() => onDirections?.(station)} title="Directions">
            <MdDirections />
          </button>
          <button
            type="button"
            className="cs-btn-book"
            onClick={() => onBook?.(station)}
            disabled={!isBookable}
            title={isBookable ? 'Book this station' : 'This station is currently unavailable for booking'}
          >
            {isBookable ? 'Book Now' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import {
  MdBolt,
  MdDirections,
  MdEvStation,
  MdGpsFixed,
  MdOutlineStar,
} from 'react-icons/md';

const STATUS_LABELS = {
  available: 'Available',
  occupied: 'Occupied',
  maintenance: 'Maintenance',
  closed: 'Closed',
};

export default function MapInfoCard({
  station,
  currentLocation,
  nearbyCount,
  onDirections,
  onLocateMe,
}) {
  if (!station) {
    return (
      <section className="map-info-card hint" aria-live="polite">
        <div className="map-info-card-head">
          <span className="map-badge neutral">Nearby Charging</span>
          <button type="button" className="map-inline-action" onClick={onLocateMe}>
            <MdGpsFixed />
            Locate me
          </button>
        </div>
        <h3 className="map-info-title">Find the best station around you</h3>
        <p className="map-info-text">
          {currentLocation
            ? `${nearbyCount} stations are ready to browse near your current area. Select any marker to view details and next actions.`
            : 'Select a station marker to explore availability, charger count, and directions.'}
        </p>
      </section>
    );
  }

  return (
    <section className="map-info-card" aria-live="polite">
      <div className="map-info-card-head">
        <span className={`map-badge ${station.status}`}>{STATUS_LABELS[station.status] || 'Station'}</span>
        <span className="map-rating">
          <MdOutlineStar />
          {station.rating.toFixed(1)}
        </span>
      </div>

      <div className="map-info-body">
        <h3 className="map-info-title">{station.name}</h3>
        <p className="map-info-address">{station.address}</p>

        <div className="map-info-metrics">
          <span className="map-chip">
            <MdEvStation />
            {station.chargers} chargers
          </span>
          <span className="map-chip">
            <MdBolt />
            {station.distanceLabel || 'Browse map'}
          </span>
        </div>
      </div>

      <div className="map-info-actions">
        <button type="button" className="map-btn-secondary" onClick={onLocateMe}>
          View
        </button>
        <button type="button" className="map-btn-primary" disabled title="Booking integration can connect here next">
          Book
        </button>
        <button type="button" className="map-btn-icon" onClick={onDirections} aria-label="Open directions">
          <MdDirections />
        </button>
      </div>
    </section>
  );
}

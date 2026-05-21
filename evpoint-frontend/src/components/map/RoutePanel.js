'use client';

import { MdClose, MdDirectionsCar, MdDirectionsWalk, MdGpsFixed, MdOpenInNew, MdRoute } from 'react-icons/md';
import TravelModeToggle from './TravelModeToggle';

function getModeIcon(travelMode) {
  return travelMode === 'WALKING' ? <MdDirectionsWalk /> : <MdDirectionsCar />;
}

export default function RoutePanel({
  station,
  routeInfo,
  travelMode,
  onTravelModeChange,
  onClose,
  onRecenter,
  onOpenExternal,
  isLoading = false,
  error = '',
}) {
  if (!station) {
    return null;
  }

  return (
    <section className="route-panel" aria-live="polite">
      <div className="route-panel-head">
        <div className="route-panel-kicker">
          <MdRoute />
          <span>Directions</span>
        </div>
        <button type="button" className="route-close-button" onClick={onClose} aria-label="Close route">
          <MdClose />
        </button>
      </div>

      <div className="route-panel-title-wrap">
        <h3 className="route-panel-title">{station.name}</h3>
        <p className="route-panel-subtitle">{station.address}</p>
      </div>

      <TravelModeToggle value={travelMode} onChange={onTravelModeChange} disabled={isLoading} />

      {isLoading ? (
        <div className="route-loading-state">
          <span className="map-status-spinner" aria-hidden="true" />
          Calculating the best route...
        </div>
      ) : error ? (
        <div className="route-error-state">{error}</div>
      ) : (
        <div className="route-summary-grid">
          <div className="route-metric-card">
            <span className="route-metric-label">Distance</span>
            <strong>{routeInfo?.distance || '--'}</strong>
          </div>
          <div className="route-metric-card">
            <span className="route-metric-label">ETA</span>
            <strong>{routeInfo?.duration || '--'}</strong>
          </div>
          <div className="route-metric-card mode">
            <span className="route-metric-label">Mode</span>
            <strong>{getModeIcon(travelMode)} {travelMode === 'WALKING' ? 'Walking' : 'Driving'}</strong>
          </div>
        </div>
      )}

      <div className="route-journey">
        <div className="route-journey-item">
          <span className="route-journey-dot origin" />
          <div>
            <div className="route-journey-label">Start</div>
            <div className="route-journey-value">You</div>
          </div>
        </div>
        <div className="route-journey-divider" />
        <div className="route-journey-item">
          <span className="route-journey-dot destination" />
          <div>
            <div className="route-journey-label">Destination</div>
            <div className="route-journey-value">{station.name}</div>
          </div>
        </div>
      </div>

      <div className="route-panel-actions">
        <button type="button" className="route-action-button secondary" onClick={onRecenter} disabled={!routeInfo && !isLoading}>
          <MdGpsFixed />
          Recenter
        </button>
        <button type="button" className="route-action-button primary" onClick={onOpenExternal}>
          <MdOpenInNew />
          Open in Google Maps
        </button>
      </div>
    </section>
  );
}

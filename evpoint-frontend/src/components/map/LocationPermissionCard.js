'use client';

import {
  MdLocationOn,
  MdOutlineLocationOff,
  MdRefresh,
  MdGpsFixed,
  MdMap,
} from 'react-icons/md';

const ICONS = {
  prompt: MdLocationOn,
  denied: MdOutlineLocationOff,
  error: MdRefresh,
  loading: MdGpsFixed,
  unsupported: MdMap,
};

export default function LocationPermissionCard({
  variant = 'prompt',
  title,
  message,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}) {
  const Icon = ICONS[variant] || MdLocationOn;

  return (
    <section className={`map-permission-card ${variant}`} role="dialog" aria-live="polite">
      <div className="map-permission-icon" aria-hidden="true">
        <Icon />
      </div>
      <div className="map-permission-copy">
        <h2 className="map-permission-title">{title}</h2>
        <p className="map-permission-text">{message}</p>
      </div>
      <div className="map-permission-actions">
        {secondaryLabel ? (
          <button type="button" className="map-btn-secondary" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        ) : null}
        {primaryLabel ? (
          <button type="button" className="map-btn-primary" onClick={onPrimary}>
            {primaryLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}

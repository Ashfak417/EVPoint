'use client';

import { useEffect } from 'react';
import { MdClose, MdDirectionsCar, MdStar } from 'react-icons/md';

export default function VehicleDetailsModal({ vehicle, onClose, loading = false }) {
  useEffect(() => {
    if (!vehicle && !loading) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [vehicle, loading, onClose]);

  if (!vehicle && !loading) return null;

  const title = vehicle ? `${vehicle.brand} ${vehicle.model} • ${vehicle.year}` : 'Loading vehicle details';

  return (
    <div className="mv-overlay" onClick={onClose} role="presentation">
      <aside
        className="mv-drawer"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Vehicle details"
      >
        <div className="mv-drawer-header">
          <div>
            <h2 className="mv-drawer-title">Vehicle Details</h2>
            <p className="mv-drawer-subtitle">{title}</p>
          </div>
          <button type="button" className="mv-icon-close" onClick={onClose} aria-label="Close">
            <MdClose style={{ fontSize: '1.25rem' }} />
          </button>
        </div>

        <div className="mv-drawer-body">
          {loading ? (
            <div className="mv-loading-panel details">
              <div className="btn-spinner mv-inline-spinner" aria-hidden="true" />
              <div>
                <div className="mv-loading-title">Loading vehicle details</div>
                <div className="mv-loading-copy">Pulling the latest information for this vehicle.</div>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div className={`mv-car-illustration${vehicle.imageUrl ? ' image' : ''}`} aria-hidden="true" style={{ width: 54, height: 54, borderRadius: 18 }}>
                  {vehicle.imageUrl ? (
                    <img src={vehicle.imageUrl} alt="" className="mv-car-image" />
                  ) : (
                    <MdDirectionsCar style={{ fontSize: '1.7rem' }} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 850, color: '#0f172a', letterSpacing: '-0.25px' }}>{title}</h3>
                    {vehicle.isDefault && (
                      <span className="mv-badge default">
                        <MdStar /> Default Vehicle
                      </span>
                    )}
                  </div>
                  <p style={{ margin: '6px 0 0 0', color: '#64748b' }}>{vehicle.nickname || vehicle.plateNumber}</p>
                </div>
              </div>

              <div className="mv-grid-2" style={{ marginTop: '14px' }}>
                <div className="mv-field">
                  <div className="mv-label">Registration Number</div>
                  <div className="mv-input" style={{ background: '#f8fafc' }}>{vehicle.plateNumber}</div>
                </div>
                <div className="mv-field">
                  <div className="mv-label">Vehicle Color</div>
                  <div className="mv-input" style={{ background: '#f8fafc' }}>{vehicle.color}</div>
                </div>
                <div className="mv-field">
                  <div className="mv-label">Battery Capacity</div>
                  <div className="mv-input" style={{ background: '#f8fafc' }}>{vehicle.batteryCapacity}</div>
                </div>
                <div className="mv-field">
                  <div className="mv-label">Max Charging Power</div>
                  <div className="mv-input" style={{ background: '#f8fafc' }}>{vehicle.maxPower}</div>
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <div className="mv-label" style={{ marginBottom: '10px' }}>Connector Types</div>
                <div className="mv-pill-row">
                  {vehicle.connectorTypes.map((type) => (
                    <span key={type} className="mv-pill">{type}</span>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: '18px', padding: '14px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#f8fafc' }}>
                <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>Booking Readiness</div>
                <div style={{ color: '#64748b', lineHeight: 1.6 }}>
                  Connector support and your default vehicle preference are ready to flow into future booking and reservation steps.
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mv-drawer-footer">
          <button type="button" className="mv-btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}

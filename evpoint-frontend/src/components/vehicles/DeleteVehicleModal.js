'use client';

import { useEffect } from 'react';

export default function DeleteVehicleModal({ vehicle, onCancel, onConfirm, loading = false }) {
  useEffect(() => {
    if (!vehicle) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [vehicle, onCancel]);

  if (!vehicle) return null;

  return (
    <div className="mv-confirm-overlay" onClick={onCancel} role="presentation">
      <div
        className="mv-confirm"
        role="dialog"
        aria-modal="true"
        aria-label="Delete vehicle confirmation"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mv-confirm-header">
          <h3 className="mv-confirm-title">Remove vehicle?</h3>
          <p className="mv-confirm-text">
            Are you sure you want to remove this vehicle?
            <br />
            <span style={{ color: '#94a3b8' }}>
              This action will remove the vehicle from your account.
            </span>
          </p>
          <p className="mv-confirm-text" style={{ marginTop: '12px', color: '#334155', fontWeight: 650 }}>
            {vehicle.brand} {vehicle.model} • {vehicle.plateNumber}
          </p>
        </div>

        <div className="mv-confirm-footer">
          <button type="button" className="mv-btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="mv-btn-danger" onClick={() => onConfirm(vehicle)} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete Vehicle'}
          </button>
        </div>
      </div>
    </div>
  );
}

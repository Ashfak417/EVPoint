'use client';

import { MdDirectionsCar, MdAdd } from 'react-icons/md';

export default function VehicleEmptyState({ onAdd }) {
  return (
    <div className="mv-empty" role="status" aria-live="polite">
      <div className="mv-empty-icon" aria-hidden="true">
        <MdDirectionsCar />
      </div>
      <h2 className="mv-empty-title">No vehicles added yet</h2>
      <p className="mv-empty-subtitle">
        Add your EV to speed up bookings and personalize your charging experience.
      </p>
      <button type="button" className="mv-btn-primary" onClick={onAdd}>
        <MdAdd style={{ fontSize: '1.15rem' }} />
        Add Your First Vehicle
      </button>
    </div>
  );
}

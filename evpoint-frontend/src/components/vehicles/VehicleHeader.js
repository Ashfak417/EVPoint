'use client';

import { MdAdd } from 'react-icons/md';

export default function VehicleHeader({ count, onAdd, connectorCount = 0, defaultVehicleName = '' }) {
  return (
    <div className="mv-header">
      <div>
        <h1 className="mv-title">My Vehicles</h1>
        <p className="mv-subtitle">
          Keep your EV garage ready for faster booking, smarter defaults, and a more personal charging experience.
        </p>
        <div className="mv-summary">
          {count === 0 ? 'No vehicles registered yet.' : `${count} vehicle${count === 1 ? '' : 's'} registered`}
        </div>
        {(defaultVehicleName || connectorCount > 0) && (
          <div className="mv-header-meta">
            {defaultVehicleName ? <span>Default: {defaultVehicleName}</span> : null}
            {connectorCount > 0 ? <span>{connectorCount} connector type{connectorCount === 1 ? '' : 's'} covered</span> : null}
          </div>
        )}
      </div>

      <div className="mv-actions">
        <button type="button" className="mv-btn-primary" onClick={onAdd}>
          <MdAdd style={{ fontSize: '1.15rem' }} />
          Add New Vehicle
        </button>
      </div>
    </div>
  );
}

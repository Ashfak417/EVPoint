'use client';

import { MdDirectionsCar, MdDirectionsWalk } from 'react-icons/md';

const MODES = [
  { value: 'DRIVING', label: 'Driving', icon: <MdDirectionsCar /> },
  { value: 'WALKING', label: 'Walking', icon: <MdDirectionsWalk /> },
];

export default function TravelModeToggle({ value, onChange, disabled = false }) {
  return (
    <div className="route-mode-toggle" role="group" aria-label="Travel mode">
      {MODES.map((mode) => (
        <button
          key={mode.value}
          type="button"
          className={`route-mode-button${value === mode.value ? ' active' : ''}`}
          onClick={() => onChange(mode.value)}
          disabled={disabled}
        >
          {mode.icon}
          <span>{mode.label}</span>
        </button>
      ))}
    </div>
  );
}

'use client';

import { MdAdd, MdGpsFixed, MdMyLocation, MdRemove } from 'react-icons/md';
import IconButton from '@/components/ui/IconButton';

export default function MapControls({
  onZoomIn,
  onZoomOut,
  onLocateMe,
  onRecenterRoute,
  isLocating = false,
  hasActiveRoute = false,
  disabled = false,
}) {
  return (
    <div className="map-controls">
      <IconButton icon={<MdAdd />} label="Zoom in" onClick={onZoomIn} disabled={disabled} />
      <IconButton icon={<MdRemove />} label="Zoom out" onClick={onZoomOut} disabled={disabled} />
      {hasActiveRoute ? (
        <IconButton icon={<MdGpsFixed />} label="Recenter route" onClick={onRecenterRoute} disabled={disabled} />
      ) : null}
      <IconButton
        icon={<MdMyLocation />}
        label={isLocating ? 'Finding your location' : 'My location'}
        onClick={onLocateMe}
        className={`direction${isLocating ? ' loading' : ''}`}
        disabled={disabled}
      />
    </div>
  );
}

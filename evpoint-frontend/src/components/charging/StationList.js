'use client';

import StationCard from './StationCard';

export default function StationList({ stations, onViewClick, onBookClick, onDirectionsClick }) {
  return (
    <div className="cs-station-list">
      {stations.map((station) => (
        <StationCard
          key={station.id}
          station={station}
          onViewClick={onViewClick}
          onBookClick={onBookClick}
          onDirectionsClick={onDirectionsClick}
        />
      ))}
    </div>
  );
}

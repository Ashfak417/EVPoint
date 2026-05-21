'use client';

import VehicleCard from './VehicleCard';

export default function VehicleList({
  vehicles,
  onView,
  onEdit,
  onDelete,
  onSetDefault,
  actionState,
}) {
  return (
    <section className="mv-grid" aria-label="Vehicle list">
      {vehicles.map((vehicle) => (
        <VehicleCard
          key={vehicle.id}
          vehicle={vehicle}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onSetDefault={onSetDefault}
          actionState={actionState}
        />
      ))}
    </section>
  );
}

'use client';

import {
  MdDirectionsCar,
  MdVisibility,
  MdEdit,
  MdDelete,
  MdStar,
  MdStarOutline,
  MdBolt,
} from 'react-icons/md';

export default function VehicleCard({
  vehicle,
  onView,
  onEdit,
  onDelete,
  onSetDefault,
  actionState,
}) {
  const title = `${vehicle.brand} ${vehicle.model} • ${vehicle.year}`;
  const isDeleting = actionState?.type === 'delete' && actionState?.vehicleId === vehicle.id;
  const isSettingDefault = actionState?.type === 'default' && actionState?.vehicleId === vehicle.id;
  const hasImage = Boolean(vehicle.imageUrl);

  return (
    <article
      className={`mv-card${vehicle.isDefault ? ' default' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => onView(vehicle)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          onView(vehicle);
        }
      }}
      aria-label={`View details for ${title}`}
    >
      <div className="mv-card-top">
        <div className="mv-card-id">
          <div className={`mv-car-illustration${hasImage ? ' image' : ''}`} aria-hidden="true">
            {hasImage ? (
              <img src={vehicle.imageUrl} alt="" className="mv-car-image" />
            ) : (
              <MdDirectionsCar style={{ fontSize: '1.45rem' }} />
            )}
          </div>

          <div className="mv-card-title">
            <p className="mv-card-name" title={title}>{title}</p>
            <p className="mv-card-nickname" title={vehicle.nickname || vehicle.plateNumber}>
              {vehicle.nickname ? vehicle.nickname : vehicle.plateNumber}
            </p>
          </div>
        </div>

        {vehicle.isDefault ? (
          <span className="mv-badge default">
            <MdStar /> Default
          </span>
        ) : (
          <span className="mv-badge">
            <MdStarOutline /> Standard
          </span>
        )}
      </div>

      <div className="mv-quick-info" aria-hidden="true">
        <span className="mv-chip">
          <MdBolt />
          {vehicle.batteryCapacity}
        </span>
        <span className="mv-chip">{vehicle.maxPower}</span>
        {vehicle.color ? <span className="mv-chip soft">{vehicle.color}</span> : null}
      </div>

      <div className="mv-card-details" aria-hidden="true">
        <div className="mv-detail">
          <span className="mv-detail-label">Plate</span>
          <span className="mv-detail-value">{vehicle.plateNumber}</span>
        </div>
        <div className="mv-detail">
          <span className="mv-detail-label">Battery</span>
          <span className="mv-detail-value">{vehicle.batteryCapacity}</span>
        </div>
        <div className="mv-detail">
          <span className="mv-detail-label">Color</span>
          <span className="mv-detail-value">{vehicle.color}</span>
        </div>
        <div className="mv-detail">
          <span className="mv-detail-label">Max Power</span>
          <span className="mv-detail-value">{vehicle.maxPower}</span>
        </div>
      </div>

      <div className="mv-pill-row" aria-label="Connector types">
        {vehicle.connectorTypes.map((type) => (
          <span key={type} className="mv-pill">{type}</span>
        ))}
      </div>

      <div className="mv-card-footer" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="mv-btn-ghost" onClick={() => onView(vehicle)} disabled={isDeleting || isSettingDefault}>
          <MdVisibility style={{ fontSize: '1.15rem' }} /> View Details
        </button>
        <button type="button" className="mv-btn-ghost" onClick={() => onEdit(vehicle)} disabled={isDeleting || isSettingDefault}>
          <MdEdit style={{ fontSize: '1.15rem' }} /> Edit
        </button>
        {!vehicle.isDefault && (
          <button type="button" className="mv-btn-ghost" onClick={() => onSetDefault(vehicle)} disabled={isDeleting || isSettingDefault}>
            <MdStar style={{ fontSize: '1.15rem' }} /> {isSettingDefault ? 'Setting Default...' : 'Set as Default'}
          </button>
        )}
        <button type="button" className="mv-btn-ghost danger" onClick={() => onDelete(vehicle)} disabled={isDeleting || isSettingDefault}>
          <MdDelete style={{ fontSize: '1.15rem' }} /> {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { MdInfoOutline, MdLocationOn } from 'react-icons/md';
import { BsLightningCharge, BsOutlet } from 'react-icons/bs';

export default function BookingCard({
  booking,
  tab,
  onView,
  onCancel,
  onMarkCompleted,
  onBookAgain,
  actionState,
}) {
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const dateParts = useMemo(() => {
    const date = new Date(`${booking.bookingDate}T00:00:00`);
    return {
      month: date.toLocaleString('en-US', { month: 'short' }),
      day: date.getDate(),
    };
  }, [booking.bookingDate]);

  const isCanceling = actionState?.type === 'cancel' && actionState.bookingId === booking.id;
  const isCompleting = actionState?.type === 'complete' && actionState.bookingId === booking.id;
  const isBookingAgain = actionState?.type === 'bookAgain' && actionState.bookingId === booking.id;

  return (
    <article className="res-card">
      <div className="res-card-top">
        <div className="res-datetime">
          <div className="res-date-box">
            <span className="res-date-month">{dateParts.month}</span>
            <span className="res-date-day">{dateParts.day}</span>
          </div>
          <span className="res-time">{booking.timeLabel}</span>
        </div>

        {tab === 'upcoming' ? (
          <label className="res-toggle-wrap">
            <span>Remind me</span>
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={() => setReminderEnabled((current) => !current)}
            />
          </label>
        ) : null}
        {tab === 'completed' ? <span className="res-badge completed">Completed</span> : null}
        {tab === 'canceled' ? <span className="res-badge canceled">Canceled</span> : null}
      </div>

      <div className="res-card-middle">
        <div className="res-info-block">
          <h3 className="res-station-name">{booking.stationName}</h3>
          <div className="res-station-address">
            <MdLocationOn /> {booking.stationAddress}
          </div>
          <div className="res-station-address">
            {booking.vehicleName} | {booking.vehiclePlateNumber}
          </div>
        </div>

        <div className="res-info-block">
          <div className="res-spec-row"><BsOutlet className="res-spec-icon" /> {booking.chargerType}</div>
          <div className="res-spec-row"><BsLightningCharge className="res-spec-icon" /> {booking.chargingSpeedLabel}</div>
          <div className="res-spec-row"><MdInfoOutline className="res-spec-icon" /> {booking.durationLabel}</div>
        </div>
      </div>

      {tab === 'upcoming' ? (
        <div className="res-info-msg">
          <MdInfoOutline style={{ fontSize: '1.2rem', marginTop: '2px', flexShrink: 0 }} />
          <span>Arrive on time to keep your slot. If you need to adjust plans, you can cancel before the session starts.</span>
        </div>
      ) : null}

      <div className="res-card-bottom">
        <div className="res-price">LKR {booking.totalAmount.toLocaleString()}</div>
        <div className="res-actions">
          {tab === 'upcoming' ? (
            <>
              <button type="button" className="res-btn-danger" onClick={() => onCancel(booking.id)} disabled={isCanceling || isCompleting}>
                {isCanceling ? 'Canceling...' : 'Cancel Booking'}
              </button>
              <button type="button" className="res-btn-primary" onClick={() => onMarkCompleted(booking.id)} disabled={isCanceling || isCompleting}>
                {isCompleting ? 'Completing...' : 'Complete'}
              </button>
            </>
          ) : null}
          {tab === 'completed' ? (
            <button type="button" className="res-btn-primary" onClick={() => onBookAgain(booking.id)} disabled={isBookingAgain}>
              {isBookingAgain ? 'Booking Again...' : 'Book Again'}
            </button>
          ) : null}
          <button type="button" className="res-btn-secondary" onClick={() => onView(booking.id)}>View</button>
        </div>
      </div>
    </article>
  );
}

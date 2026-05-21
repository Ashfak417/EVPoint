'use client';

import { useEffect } from 'react';
import { MdBolt, MdClose, MdDirectionsCar, MdElectricBolt, MdLocationOn, MdOutlinePayments, MdToday } from 'react-icons/md';

export default function BookingDetailsModal({ booking, onClose }) {
  useEffect(() => {
    if (!booking) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [booking]);

  if (!booking) {
    return null;
  }

  return (
    <div className="res-modal-overlay" onClick={onClose} role="presentation">
      <div className="res-modal-content" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <button type="button" className="bk-modal-close" onClick={onClose} aria-label="Close booking details">
          <MdClose />
        </button>

        <div className="res-modal-header">
          <div className="res-modal-heading">
            <span className="res-modal-kicker">Booking Details</span>
            <h2 className="res-modal-title">{booking.stationName}</h2>
            <p className="res-modal-subtitle">Reservation ID: #{booking.id}</p>
          </div>

          <div className="res-modal-hero-card">
            <span className={`res-modal-status ${String(booking.status || '').toLowerCase()}`}>{booking.statusLabel}</span>
            <strong>LKR {booking.totalAmount.toLocaleString()}</strong>
            <span>{booking.dateLabel} at {booking.timeLabel}</span>
          </div>
        </div>

        <div className="res-modal-body">
          <div className="res-modal-chips">
            <span className="res-modal-chip"><MdLocationOn /> {booking.stationCity}</span>
            <span className="res-modal-chip"><MdElectricBolt /> {booking.chargingSpeedLabel}</span>
            <span className="res-modal-chip"><MdOutlinePayments /> {booking.paymentMethodLabel}</span>
          </div>

          <div className="res-modal-grid">
            <section className="res-modal-panel">
              <div className="res-modal-panel-head">
                <span className="res-modal-panel-tag"><MdDirectionsCar /> Vehicle</span>
                <h3 className="res-modal-panel-title">Vehicle & Charger</h3>
              </div>
              <div className="res-modal-field-grid">
                <div className="res-modal-field">
                  <span className="res-modal-label">Vehicle</span>
                  <div className="res-modal-value">{booking.vehicleName}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Plate Number</span>
                  <div className="res-modal-value">{booking.vehiclePlateNumber}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Charger Type</span>
                  <div className="res-modal-value">{booking.chargerType}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Station Speed</span>
                  <div className="res-modal-value">{booking.chargingSpeedLabel}</div>
                </div>
              </div>
            </section>

            <section className="res-modal-panel">
              <div className="res-modal-panel-head">
                <span className="res-modal-panel-tag"><MdToday /> Schedule</span>
                <h3 className="res-modal-panel-title">Booking Schedule</h3>
              </div>
              <div className="res-modal-field-grid">
                <div className="res-modal-field">
                  <span className="res-modal-label">Booking Date</span>
                  <div className="res-modal-value">{booking.dateLabel}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Arrival Time</span>
                  <div className="res-modal-value">{booking.timeLabel}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Duration</span>
                  <div className="res-modal-value">{booking.durationLabel}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Created</span>
                  <div className="res-modal-value">{booking.bookedAtLabel}</div>
                </div>
              </div>
            </section>

            <section className="res-modal-panel res-modal-payment-panel">
              <div className="res-modal-panel-head">
                <span className="res-modal-panel-tag"><MdBolt /> Station</span>
                <h3 className="res-modal-panel-title">Station & Payment Summary</h3>
              </div>
              <div className="res-modal-field-grid res-modal-field-grid-single">
                <div className="res-modal-field">
                  <span className="res-modal-label">Charging Station</span>
                  <div className="res-modal-value res-modal-value-emphasis">{booking.stationName}</div>
                </div>
                <div className="res-modal-field">
                  <span className="res-modal-label">Address</span>
                  <div className="res-modal-value">{booking.stationAddress}</div>
                </div>
              </div>

              <div className="res-modal-summary-box">
                <div className="res-modal-summary-row"><span>Amount</span><strong>LKR {booking.amount.toLocaleString()}</strong></div>
                <div className="res-modal-summary-row"><span>Tax</span><strong>LKR {booking.tax.toLocaleString()}</strong></div>
                <div className="res-modal-summary-row"><span>Payment Method</span><strong>{booking.paymentMethodLabel}</strong></div>
                <div className="res-modal-summary-divider" />
                <div className="res-modal-summary-row res-modal-total"><span>Total</span><strong>LKR {booking.totalAmount.toLocaleString()}</strong></div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

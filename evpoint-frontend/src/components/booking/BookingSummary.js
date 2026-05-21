'use client';

const DURATION_OPTIONS = [
  { value: 'THIRTY_MINUTES', label: '30 mins' },
  { value: 'ONE_HOUR', label: '1 Hour' },
  { value: 'TWO_HOURS', label: '2 Hours' },
];

const PAYMENT_OPTIONS = [
  { value: 'PAY_ON_VISIT', label: 'Pay on Visit' },
  { value: 'CARD', label: 'Card' },
  { value: 'DIGITAL_WALLET', label: 'Digital Wallet' },
];

function formatSelectedDate(selectedDate) {
  if (!selectedDate) return '-';

  return selectedDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function BookingSummary({
  station,
  vehicle,
  selectedDate,
  selectedTime,
  selectedChargerType,
  duration,
  onDurationChange,
  paymentMethod,
  onPaymentMethodChange,
  amount,
  tax,
  total,
}) {
  return (
    <section className="bk-summary-card bk-booking-summary">
      <div className="bk-summary-top">
        <h3 className="bk-panel-title">Booking Summary</h3>
        <p className="bk-panel-subtitle">Review the session details before you confirm.</p>
      </div>

      <div className="bk-duration-switch" role="group" aria-label="Charging duration">
        {DURATION_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`bk-duration-chip${option.value === duration ? ' active' : ''}`}
            onClick={() => onDurationChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="bk-payment-switch" role="group" aria-label="Payment method">
        {PAYMENT_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`bk-payment-chip${option.value === paymentMethod ? ' active' : ''}`}
            onClick={() => onPaymentMethodChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="bk-summary-grid">
        <div className="bk-summary-field">
          <span>Station</span>
          <strong>{station?.name || '-'}</strong>
        </div>
        <div className="bk-summary-field">
          <span>Vehicle</span>
          <strong>{vehicle ? `${vehicle.brand} ${vehicle.model}` : '-'}</strong>
        </div>
        <div className="bk-summary-field">
          <span>Charger</span>
          <strong>{selectedChargerType || '-'}</strong>
        </div>
        <div className="bk-summary-field">
          <span>Date</span>
          <strong>{formatSelectedDate(selectedDate)}</strong>
        </div>
        <div className="bk-summary-field">
          <span>Time</span>
          <strong>{selectedTime || '-'}</strong>
        </div>
        <div className="bk-summary-field">
          <span>Payment</span>
          <strong>{PAYMENT_OPTIONS.find((option) => option.value === paymentMethod)?.label || '-'}</strong>
        </div>
      </div>

      <div className="bk-summary-row">
        <span>Amount Estimation</span>
        <strong>LKR {amount.toLocaleString()}</strong>
      </div>
      <div className="bk-summary-row">
        <span>Tax</span>
        <strong>LKR {tax.toLocaleString()}</strong>
      </div>
      <div className="bk-summary-divider" />
      <div className="bk-summary-row bk-total">
        <span>Total</span>
        <strong>LKR {total.toLocaleString()}</strong>
      </div>
    </section>
  );
}

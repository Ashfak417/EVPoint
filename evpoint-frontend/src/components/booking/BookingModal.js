'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  MdBolt,
  MdCalendarMonth,
  MdClose,
  MdDirectionsCar,
  MdElectricBolt,
  MdEvStation,
  MdOutlinePayments,
  MdStar,
} from 'react-icons/md';
import CalendarPicker from './CalendarPicker';
import TimeSlotGrid from './TimeSlotGrid';
import BookingSummary from './BookingSummary';
import { createBooking, getAvailability } from '@/lib/bookingApi';
import { getVehicles } from '@/lib/vehicleApi';
import '@/styles/booking.css';

const DURATION_PRICING = {
  THIRTY_MINUTES: 1000,
  ONE_HOUR: 2500,
  TWO_HOURS: 4500,
};

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildDateMeta(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(date);
  target.setHours(0, 0, 0, 0);

  if (target < today) {
    return {
      hasAvailability: false,
      isUnavailable: true,
      tone: 'unavailable',
    };
  }

  return {
    hasAvailability: true,
    isUnavailable: false,
    tone: 'available',
  };
}

export default function BookingModal({ station, onClose, onSuccess }) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(false);
  const [vehiclesError, setVehiclesError] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [selectedChargerType, setSelectedChargerType] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState('ONE_HOUR');
  const [paymentMethod, setPaymentMethod] = useState('PAY_ON_VISIT');
  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === selectedVehicleId) || null,
    [selectedVehicleId, vehicles]
  );

  const amount = DURATION_PRICING[duration] || DURATION_PRICING.ONE_HOUR;
  const tax = 0;
  const total = amount + tax;

  useEffect(() => {
    if (!station) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, station]);

  useEffect(() => {
    if (!station) {
      return;
    }

    setSelectedChargerType(station.connectorTypes?.[0] || '');
    setSelectedDate(null);
    setSelectedTime('');
    setFormError('');
    setSlotsError('');
    setAvailabilitySlots([]);

    const loadVehicles = async () => {
      setVehiclesLoading(true);

      try {
        const response = await getVehicles();
        const items = response.data || [];
        setVehicles(items);
        setVehiclesError('');

        const defaultVehicle = items.find((vehicle) => vehicle.isDefault) || items[0] || null;
        setSelectedVehicleId(defaultVehicle?.id ?? null);
      } catch (error) {
        setVehicles([]);
        setSelectedVehicleId(null);
        setVehiclesError(error?.data?.message || 'Add a vehicle first to continue with booking.');
      } finally {
        setVehiclesLoading(false);
      }
    };

    loadVehicles();
  }, [station]);

  useEffect(() => {
    if (!station || !selectedDate) {
      setAvailabilitySlots([]);
      setSelectedTime('');
      setSlotsError('');
      return;
    }

    const loadAvailability = async () => {
      setSlotsLoading(true);
      setSelectedTime('');
      setSlotsError('');

      try {
        const response = await getAvailability(station.id, toIsoDate(selectedDate));
        setAvailabilitySlots(response.data || []);
      } catch (error) {
        setAvailabilitySlots([]);
        setSlotsError(error?.data?.message || 'We could not load availability for that day.');
      } finally {
        setSlotsLoading(false);
      }
    };

    loadAvailability();
  }, [selectedDate, station]);

  const handleConfirm = useCallback(async () => {
    if (!station || !selectedVehicleId || !selectedChargerType || !selectedDate || !selectedTime) {
      return;
    }

    try {
      setSubmitting(true);
      setFormError('');

      const response = await createBooking({
        stationId: station.id,
        vehicleId: selectedVehicleId,
        chargerType: selectedChargerType,
        bookingDate: toIsoDate(selectedDate),
        arrivalTime: selectedTime,
        duration,
        paymentMethod,
      });

      onSuccess?.(response.data, response.message || 'Booking confirmed');
    } catch (error) {
      setFormError(error?.data?.message || 'We could not confirm that booking right now.');
    } finally {
      setSubmitting(false);
    }
  }, [
    duration,
    onSuccess,
    paymentMethod,
    selectedChargerType,
    selectedDate,
    selectedTime,
    selectedVehicleId,
    station,
  ]);

  if (!station) {
    return null;
  }

  const canConfirm = Boolean(
    selectedVehicleId
    && selectedChargerType
    && selectedDate
    && selectedTime
    && !slotsLoading
    && !submitting
  );

  return (
    <div className="bk-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="bk-modal-content bk-booking-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button type="button" className="bk-modal-close" onClick={onClose} aria-label="Close booking">
          <MdClose />
        </button>

        <div className="bk-modal-header bk-booking-header">
          <div className="bk-booking-heading">
            <span className="bk-booking-kicker">Book Charging Station</span>
            <h2 className="bk-modal-title bk-booking-title">{station.name}</h2>
            <p className="bk-modal-subtitle bk-booking-subtitle">{station.address}, {station.city}</p>
          </div>

          <div className="bk-station-meta-grid">
            <div className="bk-meta-pill"><MdStar /><span>{station.rating?.toFixed(1) || '4.5'}</span></div>
            <div className="bk-meta-pill"><MdEvStation /><span>{station.availableChargers}/{station.chargers} available</span></div>
            <div className="bk-meta-pill"><MdBolt /><span>{station.chargingSpeedLabel}</span></div>
          </div>
        </div>

        <div className="bk-modal-body bk-booking-body">
          <section className="bk-panel">
            <div className="bk-panel-head">
              <div className="bk-step-tag"><MdDirectionsCar /><span>Step 1</span></div>
              <div>
                <h3 className="bk-panel-title">Select Vehicle</h3>
                <p className="bk-panel-subtitle">Choose the EV you want to bring to this charging session.</p>
              </div>
            </div>

            {vehiclesLoading ? (
              <div className="bk-inline-loading"><span className="bk-spinner dark" aria-hidden="true" /> Loading your vehicles...</div>
            ) : vehicles.length === 0 ? (
              <div className="bk-empty-panel">
                <div className="bk-empty-panel-title">Add a vehicle first</div>
                <div className="bk-empty-panel-copy">You need at least one saved EV before confirming a charging booking.</div>
                <button type="button" className="bk-btn-submit inline" onClick={() => router.push('/my-vehicles')}>
                  Go to My Vehicles
                </button>
              </div>
            ) : (
              <div className="bk-choice-grid vehicle">
                {vehicles.map((vehicle) => (
                  <button
                    key={vehicle.id}
                    type="button"
                    className={`bk-choice-card${vehicle.id === selectedVehicleId ? ' active' : ''}`}
                    onClick={() => setSelectedVehicleId(vehicle.id)}
                  >
                    <div className="bk-choice-title-row">
                      <strong>{vehicle.brand} {vehicle.model}</strong>
                      {vehicle.isDefault ? <span className="bk-choice-badge">Default</span> : null}
                    </div>
                    <span>{vehicle.plateNumber}</span>
                    <small>{vehicle.batteryCapacity} | {vehicle.maxPower}</small>
                  </button>
                ))}
              </div>
            )}

            {vehiclesError && !vehicles.length ? <div className="bk-inline-error">{vehiclesError}</div> : null}
          </section>

          <section className="bk-panel">
            <div className="bk-panel-head">
              <div className="bk-step-tag"><MdElectricBolt /><span>Step 2</span></div>
              <div>
                <h3 className="bk-panel-title">Choose Connector</h3>
                <p className="bk-panel-subtitle">Pick the charger type available at this station.</p>
              </div>
            </div>

            <div className="bk-choice-grid">
              {(station.connectorTypes || []).map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`bk-chip-choice${type === selectedChargerType ? ' active' : ''}`}
                  onClick={() => setSelectedChargerType(type)}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          <section className="bk-panel">
            <div className="bk-panel-head">
              <div className="bk-step-tag"><MdCalendarMonth /><span>Step 3</span></div>
              <div>
                <h3 className="bk-panel-title">Select Date</h3>
                <p className="bk-panel-subtitle">Pick a future day to check live slot availability.</p>
              </div>
            </div>

            <CalendarPicker
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              getDateMeta={buildDateMeta}
            />
          </section>

          <section className="bk-panel">
            <div className="bk-panel-head">
              <div className="bk-step-tag"><MdOutlinePayments /><span>Step 4</span></div>
              <div>
                <h3 className="bk-panel-title">Choose Time Slot</h3>
                <p className="bk-panel-subtitle">Availability updates live from the backend for the selected station and date.</p>
              </div>
            </div>

            {slotsError ? <div className="bk-inline-error">{slotsError}</div> : null}
            <TimeSlotGrid
              selectedDate={selectedDate}
              slots={availabilitySlots}
              loading={slotsLoading}
              selectedTime={selectedTime}
              onSelectTime={setSelectedTime}
            />
          </section>

          <BookingSummary
            station={station}
            vehicle={selectedVehicle}
            selectedDate={selectedDate}
            selectedTime={selectedTime}
            selectedChargerType={selectedChargerType}
            duration={duration}
            onDurationChange={setDuration}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            amount={amount}
            tax={tax}
            total={total}
          />

          {formError ? <div className="bk-inline-error prominent">{formError}</div> : null}
        </div>

        <div className="bk-form-actions bk-booking-footer">
          <button type="button" className="bk-btn-cancel" onClick={onClose} disabled={submitting}>Cancel</button>
          <button type="button" className="bk-btn-submit" onClick={handleConfirm} disabled={!canConfirm}>
            {submitting ? (
              <span className="bk-btn-loading">
                <span className="bk-spinner" aria-hidden="true" />
                Confirming Booking...
              </span>
            ) : (
              'Confirm Booking'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

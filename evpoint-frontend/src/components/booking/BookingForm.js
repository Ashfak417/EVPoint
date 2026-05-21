'use client';

import { useState, useMemo } from 'react';
import { vehicles } from '@/data/vehicles';
import { chargerTypes } from '@/data/chargers';
import { useBookings } from '@/context/BookingsContext';
import { MdClose } from 'react-icons/md';

export default function BookingForm({ station, onSuccess, onCancel }) {
  const { addBooking } = useBookings();
  
  const [formData, setFormData] = useState({
    vehicle: '',
    chargerType: '',
    bookingDate: '',
    arrivalTime: '',
    duration: '1 Hour',
    paymentMethod: 'Pay on Visit'
  });

  const [loading, setLoading] = useState(false);

  // Auto calculate amount based on duration
  const pricingLogic = {
    '30 mins': 1000,
    '1 Hour': 2500,
    '2 Hours': 4500
  };

  const amount = pricingLogic[formData.duration] || 2500;
  const tax = 0;
  const total = amount + tax;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const isFormValid = useMemo(() => {
    return formData.vehicle && 
           formData.chargerType && 
           formData.bookingDate && 
           formData.arrivalTime && 
           formData.duration && 
           formData.paymentMethod;
  }, [formData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    
    setLoading(true);

    // Mock API delay
    setTimeout(() => {
      addBooking({
        stationName: station.name,
        stationAddress: station.address || station.location,
        vehicle: formData.vehicle,
        chargerType: formData.chargerType,
        chargingMode: 'AC/DC', // Mocked based on charger normally
        maxPower: '50 kW', // Mocked
        bookingDate: formData.bookingDate,
        arrivalTime: formData.arrivalTime,
        duration: formData.duration,
        amount,
        tax,
        total,
        paymentMethod: formData.paymentMethod
      });
      setLoading(false);
      onSuccess();
    }, 1000);
  };

  return (
    <form className="bk-form" onSubmit={handleSubmit}>
      <div className="bk-form-section">
        <h3 className="bk-section-title">Select Vehicle</h3>
        <select name="vehicle" className="bk-select" value={formData.vehicle} onChange={handleChange} required>
          <option value="" disabled>Choose your vehicle...</option>
          {vehicles.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>

      <div className="bk-form-row">
        <div className="bk-form-group">
          <label className="bk-label">Charging Station</label>
          <input type="text" className="bk-input read-only" value={station.name} readOnly />
        </div>
        <div className="bk-form-group">
          <label className="bk-label">Charger Type</label>
          <select name="chargerType" className="bk-select" value={formData.chargerType} onChange={handleChange} required>
            <option value="" disabled>Select Type...</option>
            {chargerTypes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="bk-form-row">
        <div className="bk-form-group">
          <label className="bk-label">Booking Date</label>
          <input type="date" name="bookingDate" className="bk-input" value={formData.bookingDate} onChange={handleChange} required />
        </div>
        <div className="bk-form-group">
          <label className="bk-label">Time of Arrival</label>
          <input type="time" name="arrivalTime" className="bk-input" value={formData.arrivalTime} onChange={handleChange} required />
        </div>
      </div>

      <div className="bk-form-row">
        <div className="bk-form-group">
          <label className="bk-label">Charging Duration</label>
          <select name="duration" className="bk-select" value={formData.duration} onChange={handleChange}>
            <option value="30 mins">30 mins</option>
            <option value="1 Hour">1 Hour</option>
            <option value="2 Hours">2 Hours</option>
          </select>
        </div>
        <div className="bk-form-group">
          <label className="bk-label">Payment Method</label>
          <select name="paymentMethod" className="bk-select" value={formData.paymentMethod} onChange={handleChange}>
            <option value="Pay on Visit">Pay on Visit</option>
            <option value="Card">Card</option>
            <option value="Digital Wallet">Digital Wallet</option>
          </select>
        </div>
      </div>

      <div className="bk-summary-box">
        <div className="bk-summary-row">
          <span>Amount Estimation</span>
          <span>LKR {amount.toLocaleString()}</span>
        </div>
        <div className="bk-summary-row">
          <span>Tax</span>
          <span>LKR {tax}</span>
        </div>
        <div className="bk-summary-divider"></div>
        <div className="bk-summary-row bk-total">
          <span>Total Amount</span>
          <span>LKR {total.toLocaleString()}</span>
        </div>
      </div>

      <div className="bk-form-actions">
        <button type="button" className="bk-btn-cancel" onClick={onCancel}>Cancel</button>
        <button type="submit" className="bk-btn-submit" disabled={!isFormValid || loading}>
          {loading ? 'Confirming...' : 'Confirm Booking'}
        </button>
      </div>
    </form>
  );
}

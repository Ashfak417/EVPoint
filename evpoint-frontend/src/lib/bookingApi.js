'use client';

import { getApiBaseUrl, getToken } from '@/lib/auth';

function toTitleCase(value) {
  return String(value || '')
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeBooking(booking) {
  if (!booking || typeof booking !== 'object') {
    return booking;
  }

  return {
    ...booking,
    statusLabel: toTitleCase(booking.status),
    durationLabel: toTitleCase(booking.duration).replace('Thirty Minutes', '30 mins'),
    paymentMethodLabel: toTitleCase(booking.paymentMethod).replace('Pay On Visit', 'Pay on Visit'),
    chargingSpeedLabel: toTitleCase(booking.chargingSpeed).replace('Ultra Fast', 'Ultra Fast'),
    bookedAtLabel: booking.createdAt ? new Date(booking.createdAt).toLocaleString() : '',
    dateLabel: booking.bookingDate ? new Date(`${booking.bookingDate}T00:00:00`).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }) : '',
    timeLabel: booking.arrivalTime ? booking.arrivalTime.slice(0, 5) : '',
  };
}

function normalizeAvailabilitySlot(slot) {
  return {
    ...slot,
    status: String(slot.status || '').toLowerCase(),
    statusLabel: toTitleCase(slot.status),
  };
}

function normalizePayload(data, type) {
  if (type === 'availability') {
    return Array.isArray(data) ? data.map(normalizeAvailabilitySlot) : normalizeAvailabilitySlot(data);
  }

  return Array.isArray(data) ? data.map(normalizeBooking) : normalizeBooking(data);
}

async function requestBookingApi(path, options = {}, { authRequired = true, type = 'booking' } = {}) {
  const token = getToken();

  if (authRequired && !token) {
    const error = new Error('You need to sign in to continue.');
    error.status = 401;
    throw error;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(authRequired && token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Booking request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  if (data && typeof data === 'object' && 'data' in data) {
    return {
      ...data,
      data: normalizePayload(data.data, type),
    };
  }

  return data;
}

export function getAvailability(stationId, date) {
  return requestBookingApi(
    `/api/bookings/availability?stationId=${encodeURIComponent(stationId)}&date=${encodeURIComponent(date)}`,
    { method: 'GET' },
    { type: 'availability' }
  );
}

export function createBooking(payload) {
  return requestBookingApi('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMyBookings() {
  return requestBookingApi('/api/bookings/my', { method: 'GET' });
}

export function getBookingsByStatus(status) {
  return requestBookingApi(`/api/bookings/my/status/${encodeURIComponent(status)}`, { method: 'GET' });
}

export function getBookingById(id) {
  return requestBookingApi(`/api/bookings/${id}`, { method: 'GET' });
}

export function cancelBooking(id) {
  return requestBookingApi(`/api/bookings/${id}/cancel`, { method: 'PATCH' });
}

export function completeBooking(id) {
  return requestBookingApi(`/api/bookings/${id}/complete`, { method: 'PATCH' });
}

export function bookAgain(id) {
  return requestBookingApi(`/api/bookings/${id}/book-again`, { method: 'POST' });
}

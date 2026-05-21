'use client';

import { getApiBaseUrl } from '@/lib/auth';

function toTitleCase(value) {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeStation(station) {
  if (!station || typeof station !== 'object') {
    return station;
  }

  const status = String(station.status || '').toLowerCase();
  const chargingSpeed = station.chargingSpeed ? String(station.chargingSpeed).toLowerCase() : '';
  const distanceKm = typeof station.distanceKm === 'number' ? station.distanceKm : null;
  const chargerCount = station.chargerCount ?? station.chargers ?? 0;

  return {
    ...station,
    status,
    statusLabel: status ? toTitleCase(status) : 'Station',
    chargingSpeed,
    chargingSpeedLabel: chargingSpeed ? toTitleCase(chargingSpeed) : 'Charging',
    lat: station.latitude,
    lng: station.longitude,
    location: station.city,
    chargers: chargerCount,
    reviewCount: station.reviewCount ?? 0,
    reviews: station.reviewCount ?? 0,
    image: station.imageUrl,
    hours: station.openingHours,
    connectorTypes: Array.isArray(station.connectorTypes) ? station.connectorTypes : [],
    amenities: Array.isArray(station.amenities) ? station.amenities : [],
    distanceKm,
    distanceLabel: distanceKm == null ? 'Browse map' : `${distanceKm.toFixed(1)} km away`,
  };
}

function normalizePayload(data) {
  if (Array.isArray(data)) {
    return data.map(normalizeStation);
  }

  return normalizeStation(data);
}

async function requestStationApi(path) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Unable to load charging stations');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  if (data && typeof data === 'object' && 'data' in data) {
    return {
      ...data,
      data: normalizePayload(data.data),
    };
  }

  return data;
}

export function getStations() {
  return requestStationApi('/api/stations');
}

export function getStationById(id) {
  return requestStationApi(`/api/stations/${id}`);
}

export function searchStations(query) {
  return requestStationApi(`/api/stations/search?query=${encodeURIComponent(query)}`);
}

export function getStationsByCity(city) {
  return requestStationApi(`/api/stations/city/${encodeURIComponent(city)}`);
}

export function getStationsByStatus(status) {
  return requestStationApi(`/api/stations/status/${encodeURIComponent(status)}`);
}

export function getNearbyStations(lat, lng, radiusKm) {
  return requestStationApi(`/api/stations/nearby?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&radiusKm=${encodeURIComponent(radiusKm)}`);
}

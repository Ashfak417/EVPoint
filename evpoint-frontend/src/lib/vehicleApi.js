'use client';

import { getApiBaseUrl, getToken } from '@/lib/auth';

function normalizeVehicle(vehicle) {
  if (!vehicle || typeof vehicle !== 'object') {
    return vehicle;
  }

  return {
    ...vehicle,
    isDefault: typeof vehicle.isDefault === 'boolean'
      ? vehicle.isDefault
      : Boolean(vehicle.default),
  };
}

function normalizeVehiclePayload(data) {
  if (Array.isArray(data)) {
    return data.map(normalizeVehicle);
  }

  return normalizeVehicle(data);
}

async function requestVehicleApi(path, options = {}) {
  const token = getToken();

  if (!token) {
    const error = new Error('You need to sign in to manage vehicles.');
    error.status = 401;
    throw error;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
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
    const error = new Error(data?.message || 'Vehicle request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  if (data && typeof data === 'object' && 'data' in data) {
    return {
      ...data,
      data: normalizeVehiclePayload(data.data),
    };
  }

  return data;
}

export function getVehicles() {
  return requestVehicleApi('/api/vehicles');
}

export function getVehicleById(id) {
  return requestVehicleApi(`/api/vehicles/${id}`);
}

export function createVehicle(payload) {
  return requestVehicleApi('/api/vehicles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateVehicle(id, payload) {
  return requestVehicleApi(`/api/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteVehicle(id) {
  return requestVehicleApi(`/api/vehicles/${id}`, {
    method: 'DELETE',
  });
}

export function setDefaultVehicle(id) {
  return requestVehicleApi(`/api/vehicles/${id}/default`, {
    method: 'PATCH',
  });
}

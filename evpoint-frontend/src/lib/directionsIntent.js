'use client';

const ROUTE_INTENT_KEY = 'evpoint_route_intent';

export function saveRouteIntent(intent) {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.setItem(ROUTE_INTENT_KEY, JSON.stringify(intent));
}

export function readRouteIntent() {
  if (typeof window === 'undefined') {
    return null;
  }

  const raw = window.sessionStorage.getItem(ROUTE_INTENT_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearRouteIntent() {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.removeItem(ROUTE_INTENT_KEY);
}

export function buildGoogleMapsDirectionsUrl(origin, destination) {
  if (!destination) {
    return 'https://www.google.com/maps';
  }

  const destinationQuery = `${destination.lat},${destination.lng}`;

  if (!origin) {
    return `https://www.google.com/maps/dir/?api=1&destination=${destinationQuery}`;
  }

  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destinationQuery}`;
}

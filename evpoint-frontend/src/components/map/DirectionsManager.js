'use client';

import { useEffect, useRef } from 'react';

const ROUTES_API_ENDPOINT = 'https://routes.googleapis.com/directions/v2:computeRoutes';

function decodeEncodedPolyline(encoded) {
  if (!encoded) {
    return [];
  }

  const path = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte;

    do {
      byte = encoded.charCodeAt(index) - 63;
      index += 1;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    lat += (result & 1) ? ~(result >> 1) : (result >> 1);

    result = 0;
    shift = 0;

    do {
      byte = encoded.charCodeAt(index) - 63;
      index += 1;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    lng += (result & 1) ? ~(result >> 1) : (result >> 1);

    path.push({
      lat: lat / 1e5,
      lng: lng / 1e5,
    });
  }

  return path;
}

function formatDistance(distanceMeters) {
  if (distanceMeters == null) {
    return undefined;
  }

  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

function formatDuration(durationValue) {
  if (!durationValue) {
    return undefined;
  }

  const seconds = typeof durationValue === 'number'
    ? durationValue
    : Number.parseFloat(String(durationValue).replace('s', ''));

  if (!Number.isFinite(seconds)) {
    return undefined;
  }

  const totalMinutes = Math.max(1, Math.round(seconds / 60));

  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (minutes === 0) {
      return `${hours} hr`;
    }

    return `${hours} hr ${minutes} min`;
  }

  return `${totalMinutes} min`;
}

function buildBoundsFromPath(path) {
  if (!window.google?.maps || path.length === 0) {
    return null;
  }

  const bounds = new window.google.maps.LatLngBounds();
  path.forEach((point) => bounds.extend(point));
  return bounds;
}

function buildRoutesApiResult(route, bounds) {
  return {
    routes: [{
      bounds,
      legs: [{
        distance: route?.distanceMeters != null
          ? { text: formatDistance(route.distanceMeters) }
          : undefined,
        duration: route?.duration
          ? { text: formatDuration(route.duration) }
          : undefined,
      }],
    }],
  };
}

function toRoutesTravelMode(travelMode) {
  return travelMode === 'WALKING' ? 'WALK' : 'DRIVE';
}

export default function DirectionsManager({
  map,
  isActive,
  origin,
  destination,
  travelMode,
  onRouteLoaded,
  onRouteError,
  onLoadingChange,
}) {
  const polylineRef = useRef(null);
  const requestIdRef = useRef(0);
  const lastRequestKeyRef = useRef('');
  const abortControllerRef = useRef(null);

  useEffect(() => {
    if (!map || !window.google?.maps) {
      return undefined;
    }

    if (!polylineRef.current) {
      polylineRef.current = new window.google.maps.Polyline({
        strokeColor: '#4f46e5',
        strokeOpacity: 0.9,
        strokeWeight: 6,
        geodesic: true,
        zIndex: 500,
      });
    }

    return () => {
      abortControllerRef.current?.abort();
      polylineRef.current?.setMap(null);
    };
  }, [map]);

  useEffect(() => {
    if (!polylineRef.current) {
      return;
    }

    if (!isActive || !map || !origin || !destination) {
      lastRequestKeyRef.current = '';
      abortControllerRef.current?.abort();
      polylineRef.current.setPath([]);
      polylineRef.current.setMap(null);
      onLoadingChange?.(false);
      return;
    }

    const requestKey = [
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng,
      travelMode,
    ].join(':');

    if (lastRequestKeyRef.current === requestKey) {
      return;
    }

    lastRequestKeyRef.current = requestKey;
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    polylineRef.current.setMap(map);
    onLoadingChange?.(true);

    const requestBody = {
      origin: {
        location: {
          latLng: {
            latitude: origin.lat,
            longitude: origin.lng,
          },
        },
      },
      destination: {
        location: {
          latLng: {
            latitude: destination.lat,
            longitude: destination.lng,
          },
        },
      },
      travelMode: toRoutesTravelMode(travelMode),
    };

    const handleFailure = (status, errorPayload) => {
      if (requestId !== requestIdRef.current) {
        return;
      }

      if (status === 'ABORTED') {
        return;
      }

      onLoadingChange?.(false);
      polylineRef.current?.setPath([]);
      polylineRef.current?.setMap(null);
      onRouteError?.(status || errorPayload?.error?.status || errorPayload?.error?.message || 'UNKNOWN_ERROR');
    };

    const computeRoute = async () => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

      if (!apiKey) {
        throw new Error('ROUTES_API_KEY_MISSING');
      }

      console.info('[EVPoint Maps] Routes API request body:', requestBody);

      const response = await fetch(ROUTES_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      console.info('[EVPoint Maps] Routes API response status:', response.status, response.statusText);

      let responseJson = null;

      try {
        responseJson = await response.json();
      } catch (error) {
        responseJson = null;
      }

      if (!response.ok) {
        console.error('[EVPoint Maps] Routes API error response JSON:', responseJson);
        throw {
          status: responseJson?.error?.status || `HTTP_${response.status}`,
          payload: responseJson,
        };
      }

      const route = responseJson?.routes?.[0];

      if (!route?.polyline?.encodedPolyline) {
        throw {
          status: 'ZERO_RESULTS',
          payload: responseJson,
        };
      }

      const decodedPath = decodeEncodedPolyline(route.polyline.encodedPolyline);

      if (decodedPath.length === 0) {
        throw {
          status: 'ZERO_RESULTS',
          payload: responseJson,
        };
      }

      if (requestId !== requestIdRef.current) {
        return;
      }

      const bounds = buildBoundsFromPath(decodedPath);

      polylineRef.current?.setPath(decodedPath);
      polylineRef.current?.setMap(map);

      if (bounds) {
        map.fitBounds(bounds, 72);
      }

      onLoadingChange?.(false);
      onRouteLoaded?.(buildRoutesApiResult(route, bounds));
    };

    computeRoute().catch((error) => {
      if (error?.name === 'AbortError') {
        handleFailure('ABORTED');
        return;
      }

      handleFailure(error?.status || error?.message, error?.payload);
    });
  }, [destination, isActive, map, onLoadingChange, onRouteError, onRouteLoaded, origin, travelMode]);

  return null;
}

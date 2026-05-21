'use client';

import { useCallback, useEffect, useState } from 'react';

export default function useGeolocation() {
  const [permissionState, setPermissionState] = useState('checking');
  const [location, setLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState('');

  const requestLocation = useCallback(() => new Promise((resolve) => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setPermissionState('unsupported');
      setError('Your browser does not support location access.');
      resolve(null);
      return;
    }

    setIsLocating(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setLocation(nextLocation);
        setPermissionState('granted');
        setIsLocating(false);
        resolve(nextLocation);
      },
      (geoError) => {
        setIsLocating(false);

        if (geoError.code === geoError.PERMISSION_DENIED) {
          setPermissionState('denied');
          setError('Location access is disabled. You can still browse stations manually.');
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setError('We could not determine your location right now.');
        } else {
          setError('Location request timed out. Please try again.');
        }

        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }), []);

  useEffect(() => {
    let mounted = true;
    let permissionStatus = null;

    if (typeof window === 'undefined' || !navigator.geolocation) {
      setPermissionState('unsupported');
      setError('Your browser does not support location access.');
      return undefined;
    }

    if (!navigator.permissions?.query) {
      setPermissionState('prompt');
      return undefined;
    }

    navigator.permissions.query({ name: 'geolocation' }).then((status) => {
      if (!mounted) {
        return;
      }

      permissionStatus = status;
      setPermissionState(status.state);

      if (status.state === 'granted') {
        requestLocation();
      }

      status.onchange = () => {
        if (!mounted) {
          return;
        }

        setPermissionState(status.state);

        if (status.state === 'granted') {
          requestLocation();
        }
      };
    }).catch(() => {
      if (mounted) {
        setPermissionState('prompt');
      }
    });

    return () => {
      mounted = false;

      if (permissionStatus) {
        permissionStatus.onchange = null;
      }
    };
  }, [requestLocation]);

  return {
    permissionState,
    location,
    isLocating,
    error,
    requestLocation,
  };
}

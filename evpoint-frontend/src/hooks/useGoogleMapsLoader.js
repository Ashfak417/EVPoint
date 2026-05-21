'use client';

import { useEffect, useState } from 'react';

const GOOGLE_MAPS_SCRIPT_ID = 'evpoint-google-maps-script';
const GOOGLE_MAPS_CALLBACK = '__evpointInitGoogleMaps';
const GOOGLE_MAPS_SCRIPT_PREFIX = 'https://maps.googleapis.com/maps/api/js';

function getGlobalMapsState() {
  if (!globalThis.__evpointGoogleMapsState) {
    globalThis.__evpointGoogleMapsState = {
      scriptPromise: null,
      configuredSrc: null,
    };
  }

  return globalThis.__evpointGoogleMapsState;
}

function getScriptSrc(apiKey) {
  return `${GOOGLE_MAPS_SCRIPT_PREFIX}?key=${apiKey}&libraries=places,marker&v=beta&loading=async&callback=${GOOGLE_MAPS_CALLBACK}`;
}

function loadGoogleMapsScript(apiKey) {
  const globalMapsState = getGlobalMapsState();
  const scriptSrc = getScriptSrc(apiKey);

  if (globalMapsState.scriptPromise && globalMapsState.configuredSrc === scriptSrc) {
    return globalMapsState.scriptPromise;
  }

  globalMapsState.configuredSrc = scriptSrc;

  globalMapsState.scriptPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Window is not available'));
      return;
    }

    if (window.google?.maps?.Map) {
      resolve(window.google.maps);
      return;
    }

    document.querySelectorAll(`script[src^="${GOOGLE_MAPS_SCRIPT_PREFIX}"]`).forEach((script) => {
      if (script.id !== GOOGLE_MAPS_SCRIPT_ID) {
        script.remove();
      }
    });

    const existingScript = document.getElementById(GOOGLE_MAPS_SCRIPT_ID);

    if (existingScript && existingScript.getAttribute('src') !== scriptSrc) {
      existingScript.remove();
    }

    window[GOOGLE_MAPS_CALLBACK] = () => {
      resolve(window.google.maps);
    };

    const managedScript = document.getElementById(GOOGLE_MAPS_SCRIPT_ID);

    if (managedScript) {
      managedScript.addEventListener('error', () => reject(new Error('Google Maps failed to load')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = GOOGLE_MAPS_SCRIPT_ID;
    script.src = scriptSrc;
    script.async = true;
    script.defer = true;
    script.onerror = () => reject(new Error('Google Maps failed to load'));
    document.head.appendChild(script);
  });

  return globalMapsState.scriptPromise;
}

export default function useGoogleMapsLoader() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const rawMapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;
  const mapId = rawMapId && rawMapId !== 'YOUR_MAP_ID' ? rawMapId : undefined;
  const [state, setState] = useState({
    isLoaded: false,
    mapsLibrary: null,
    markerLibrary: null,
    routesLibrary: null,
    error: '',
  });

  useEffect(() => {
    let active = true;

    if (!apiKey) {
      setState({
        isLoaded: false,
        mapsLibrary: null,
        markerLibrary: null,
        routesLibrary: null,
        error: 'Google Maps API key is missing. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to continue.',
      });
      return undefined;
    }

    loadGoogleMapsScript(apiKey)
      .then((googleMaps) => {
        if (!active) {
          return;
        }

        setState({
          isLoaded: true,
          mapsLibrary: { Map: googleMaps.Map },
          markerLibrary: { AdvancedMarkerElement: googleMaps.marker?.AdvancedMarkerElement || null },
          routesLibrary: googleMaps.routes || {},
          error: '',
        });
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        console.error('[EVPoint Maps] Google Maps loader error:', error);
        setState({
          isLoaded: false,
          mapsLibrary: null,
          markerLibrary: null,
          routesLibrary: null,
          error: 'Google Maps could not be loaded right now. Please verify the API key and try again.',
        });
      });

    return () => {
      active = false;
    };
  }, [apiKey]);

  return {
    ...state,
    mapId,
  };
}

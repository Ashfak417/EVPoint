'use client';

import { useEffect, useMemo, useRef } from 'react';
import createCurrentLocationMarker from './CurrentLocationMarker';
import createStationMarker from './StationMarker';

const FALLBACK_MAP_STYLE = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ saturation: -15 }, { lightness: 10 }] },
  { featureType: 'water', stylers: [{ color: '#dbeafe' }] },
];

export default function GoogleMapView({
  mapsLibrary,
  markerLibrary,
  mapId,
  center,
  userLocation,
  stations,
  selectedStationId,
  disableMarkerInteraction = false,
  onStationSelect,
  onMapReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const stationMarkersRef = useRef([]);
  const currentLocationMarkerRef = useRef(null);
  const supportsAdvancedMarkers = useMemo(
    () => Boolean(mapId && markerLibrary?.AdvancedMarkerElement),
    [mapId, markerLibrary]
  );

  useEffect(() => {
    if (!mapsLibrary || !containerRef.current || mapRef.current) {
      return;
    }

    const MapConstructor = mapsLibrary?.Map || window.google?.maps?.Map;

    if (typeof MapConstructor !== 'function') {
      console.error('[EVPoint Maps] Map constructor is unavailable.', mapsLibrary);
      return;
    }

    mapRef.current = new MapConstructor(containerRef.current, {
      center,
      zoom: userLocation ? 14 : 12,
      disableDefaultUI: true,
      mapId,
      clickableIcons: false,
      gestureHandling: 'greedy',
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      zoomControl: false,
      styles: mapId ? undefined : FALLBACK_MAP_STYLE,
    });

    onMapReady?.(mapRef.current);
  }, [center, mapId, mapsLibrary, onMapReady, userLocation]);

  useEffect(() => {
    if (!mapRef.current || !center) {
      return;
    }

    mapRef.current.panTo(center);
  }, [center]);

  useEffect(() => {
    if (!mapRef.current) {
      return;
    }

    stationMarkersRef.current.forEach((marker) => marker.__cleanup?.());
    stationMarkersRef.current = stations.map((station) => createStationMarker(
      supportsAdvancedMarkers ? markerLibrary.AdvancedMarkerElement : null,
      mapRef.current,
      station,
      station.id === selectedStationId,
      disableMarkerInteraction ? null : onStationSelect
    ));

    return () => {
      stationMarkersRef.current.forEach((marker) => marker.__cleanup?.());
      stationMarkersRef.current = [];
    };
  }, [disableMarkerInteraction, markerLibrary, onStationSelect, selectedStationId, stations, supportsAdvancedMarkers]);

  useEffect(() => {
    if (!mapRef.current) {
      return;
    }

    if (currentLocationMarkerRef.current) {
      currentLocationMarkerRef.current.__cleanup?.();
      currentLocationMarkerRef.current = null;
    }

    if (!userLocation) {
      return;
    }

    currentLocationMarkerRef.current = createCurrentLocationMarker(
      supportsAdvancedMarkers ? markerLibrary?.AdvancedMarkerElement : null,
      mapRef.current,
      userLocation
    );

    return () => {
      if (currentLocationMarkerRef.current) {
        currentLocationMarkerRef.current.__cleanup?.();
        currentLocationMarkerRef.current = null;
      }
    };
  }, [markerLibrary, supportsAdvancedMarkers, userLocation]);

  return <div ref={containerRef} className="map-google-canvas" />;
}

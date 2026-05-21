'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import BookingModal from '@/components/booking/BookingModal';
import BookingSuccessToast from '@/components/booking/BookingSuccessToast';
import MapControls from './MapControls';
import GoogleMapView from './GoogleMapView';
import DirectionsManager from './DirectionsManager';
import LocationPermissionCard from './LocationPermissionCard';
import MapInfoCard from './MapInfoCard';
import RoutePanel from './RoutePanel';
import StationModal from './StationModal';
import useGoogleMapsLoader from '@/hooks/useGoogleMapsLoader';
import useGeolocation from '@/hooks/useGeolocation';
import { buildGoogleMapsDirectionsUrl, clearRouteIntent, readRouteIntent } from '@/lib/directionsIntent';
import { getNearbyStations, getStations } from '@/lib/stationApi';
import '@/styles/dashboard.css';

const DEFAULT_MAP_CENTER = { lat: 5.9485, lng: 80.5353 };

export default function MapView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded, mapsLibrary, markerLibrary, mapId, error: mapError } = useGoogleMapsLoader();
  const {
    permissionState,
    location,
    isLocating,
    error: locationError,
    requestLocation,
  } = useGeolocation();

  const mapInstanceRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [stations, setStations] = useState([]);
  const [stationsLoading, setStationsLoading] = useState(true);
  const [stationsError, setStationsError] = useState('');
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [previewStationId, setPreviewStationId] = useState(null);
  const [bookingStation, setBookingStation] = useState(null);
  const [toast, setToast] = useState(null);
  const [dismissedPrompt, setDismissedPrompt] = useState(false);
  const [mapCenter, setMapCenter] = useState(DEFAULT_MAP_CENTER);
  const [routeState, setRouteState] = useState({
    active: false,
    loading: false,
    travelMode: 'DRIVING',
    result: null,
    error: '',
    stationId: null,
  });

  useEffect(() => {
    if (location) {
      setMapCenter(location);
    }
  }, [location]);

  const loadStations = useCallback(async () => {
    setStationsLoading(true);

    try {
      let response;

      if (location) {
        response = await getNearbyStations(location.lat, location.lng, 40);

        if (!response.data || response.data.length === 0) {
          response = await getStations();
        }
      } else {
        response = await getStations();
      }

      setStations(response.data || []);
      setStationsError('');
    } catch (error) {
      setStations([]);
      setStationsError(error?.data?.message || 'We could not load charging stations right now.');
    } finally {
      setStationsLoading(false);
    }
  }, [location]);

  useEffect(() => {
    loadStations();
  }, [loadStations]);

  const selectedStation = useMemo(
    () => stations.find((station) => station.id === selectedStationId) || null,
    [selectedStationId, stations]
  );

  const previewStation = useMemo(
    () => stations.find((station) => station.id === previewStationId) || null,
    [previewStationId, stations]
  );

  const activeRouteStation = useMemo(
    () => stations.find((station) => station.id === routeState.stationId) || null,
    [routeState.stationId, stations]
  );

  const routeOrigin = useMemo(() => (
    location ? { lat: location.lat, lng: location.lng } : null
  ), [location?.lat, location?.lng]);

  const routeDestination = useMemo(() => (
    activeRouteStation ? { lat: activeRouteStation.lat, lng: activeRouteStation.lng } : null
  ), [activeRouteStation?.lat, activeRouteStation?.lng]);

  const routeInfo = useMemo(() => {
    const leg = routeState.result?.routes?.[0]?.legs?.[0];

    if (!leg) {
      return null;
    }

    return {
      distance: leg.distance?.text || '--',
      duration: leg.duration?.text || '--',
      bounds: routeState.result?.routes?.[0]?.bounds || null,
    };
  }, [routeState.result]);

  const nearbyCount = stations.length;

  const handleMapReady = useCallback((map) => {
    mapInstanceRef.current = map;
    setMapInstance(map);
  }, []);

  const handleZoomIn = useCallback(() => {
    mapInstanceRef.current?.setZoom((mapInstanceRef.current.getZoom() || 13) + 1);
  }, []);

  const handleZoomOut = useCallback(() => {
    mapInstanceRef.current?.setZoom((mapInstanceRef.current.getZoom() || 13) - 1);
  }, []);

  const handleLocateMe = useCallback(async () => {
    const nextLocation = location || await requestLocation();

    if (nextLocation) {
      setMapCenter(nextLocation);
      mapInstanceRef.current?.panTo(nextLocation);
      mapInstanceRef.current?.setZoom(15);
    }
  }, [location, requestLocation]);

  const handleSelectStation = useCallback((station) => {
    setSelectedStationId(station.id);
    setPreviewStationId(station.id);
    const target = { lat: station.lat, lng: station.lng };
    setMapCenter(target);
    mapInstanceRef.current?.panTo(target);
  }, []);

  const handleRouteLoaded = useCallback((result) => {
    setRouteState((current) => ({
      ...current,
      result,
      error: '',
    }));
  }, []);

  const handleRouteLoadingChange = useCallback((loading) => {
    setRouteState((current) => {
      if (current.loading === loading) {
        return current;
      }

      return {
        ...current,
        loading,
      };
    });
  }, []);

  const handleRouteError = useCallback((status) => {
    const normalizedStatus = String(status || '').toUpperCase();
    let nextMessage = 'We could not calculate directions right now.';

    console.error('[EVPoint Maps] Route calculation failed:', status);

    if (normalizedStatus.includes('ZERO_RESULTS')) {
      nextMessage = 'Route unavailable for this trip right now.';
    } else if (normalizedStatus.includes('ROUTES_API_UNAVAILABLE')) {
      nextMessage = 'The Google Maps Routes library is unavailable in this browser session. Please refresh and try again.';
    } else if (normalizedStatus.includes('REQUEST_DENIED') || normalizedStatus.includes('LEGACYAPINOTACTIVATEDMAPERROR')) {
      nextMessage = 'Directions are not enabled for this Google Maps project yet. Enable Routes API in Google Cloud to use in-app navigation.';
    } else if (normalizedStatus.includes('INVALID_ARGUMENT')) {
      nextMessage = 'Google Maps rejected this route request. Please check the station coordinates and try again.';
    } else if (normalizedStatus.includes('PERMISSION_DENIED')) {
      nextMessage = 'Google Maps denied this route request. Please verify billing, Routes API, and API key restrictions.';
    }

    setRouteState((current) => {
      if (current.result == null && current.error === nextMessage) {
        return current;
      }

      return {
        ...current,
        result: null,
        error: nextMessage,
      };
    });
  }, []);

  const handleDirections = useCallback(async (station = selectedStation) => {
    if (!station || typeof station !== 'object' || typeof station.lat !== 'number' || typeof station.lng !== 'number') {
      return;
    }

    const nextLocation = location || await requestLocation();

    if (!nextLocation) {
      setRouteState((current) => ({
        ...current,
        active: false,
        stationId: station.id,
        result: null,
        error: 'Enable location to use directions.',
      }));
      return;
    }

    setSelectedStationId(station.id);
    setPreviewStationId(null);
    setRouteState((current) => ({
      ...current,
      active: true,
      stationId: station.id,
      result: null,
      error: '',
    }));
    mapInstanceRef.current?.panTo(nextLocation);
  }, [location, requestLocation, selectedStation]);

  const handleCloseRoute = useCallback(() => {
    setRouteState((current) => ({
      ...current,
      active: false,
      loading: false,
      result: null,
      error: '',
      stationId: null,
    }));
    setPreviewStationId(null);
  }, []);

  const handleRecenterRoute = useCallback(() => {
    const bounds = routeState.result?.routes?.[0]?.bounds;

    if (bounds) {
      mapInstanceRef.current?.fitBounds(bounds, 72);
      return;
    }

    if (selectedStation) {
      mapInstanceRef.current?.panTo({ lat: selectedStation.lat, lng: selectedStation.lng });
      mapInstanceRef.current?.setZoom(14);
    }
  }, [routeState.result, selectedStation]);

  const handleOpenExternalDirections = useCallback(() => {
    const station = activeRouteStation || selectedStation;

    if (!station) {
      return;
    }

    window.open(
      buildGoogleMapsDirectionsUrl(location, { lat: station.lat, lng: station.lng }),
      '_blank',
      'noopener,noreferrer'
    );
  }, [activeRouteStation, location, selectedStation]);

  useEffect(() => {
    const stationIdFromQuery = searchParams.get('stationId');
    const shouldRoute = searchParams.get('directions') === '1';
    const routeIntent = readRouteIntent();
    const targetStationId = stationIdFromQuery || routeIntent?.stationId;

    if (!targetStationId || stations.length === 0) {
      return;
    }

    const targetStation = stations.find((station) => String(station.id) === String(targetStationId));

    if (!targetStation) {
      clearRouteIntent();
      return;
    }

    setSelectedStationId(targetStation.id);
    setPreviewStationId(shouldRoute || routeIntent?.autoStart ? null : targetStation.id);
    setMapCenter({ lat: targetStation.lat, lng: targetStation.lng });

    if (shouldRoute || routeIntent?.autoStart) {
      handleDirections(targetStation);
    }

    clearRouteIntent();

    if (searchParams.toString()) {
      router.replace('/dashboard');
    }
  }, [handleDirections, router, searchParams, stations]);

  const showPermissionPrompt = permissionState === 'prompt' && !dismissedPrompt;
  const showDeniedState = permissionState === 'denied';
  const showUnsupportedState = permissionState === 'unsupported';
  const showLocationError = Boolean(locationError) && permissionState !== 'denied';

  return (
    <div className="map-container">
      {!isLoaded ? (
        <div className="map-surface-loading">
          <div className="map-surface-grid" />
          <div className="map-surface-copy">
            <div className="map-surface-title">Preparing your EV charging map</div>
            <div className="map-surface-text">Loading Google Maps and nearby station layers...</div>
          </div>
        </div>
      ) : (
        <GoogleMapView
          mapsLibrary={mapsLibrary}
          markerLibrary={markerLibrary}
          mapId={mapId}
          center={mapCenter}
          userLocation={location}
          stations={stations}
          selectedStationId={selectedStationId}
          disableMarkerInteraction={routeState.active}
          onStationSelect={handleSelectStation}
          onMapReady={handleMapReady}
        />
      )}

      <DirectionsManager
        map={mapInstance}
        isActive={routeState.active}
        origin={routeOrigin}
        destination={routeDestination}
        travelMode={routeState.travelMode}
        onRouteLoaded={handleRouteLoaded}
        onRouteError={handleRouteError}
        onLoadingChange={handleRouteLoadingChange}
      />

      {mapError ? (
        <LocationPermissionCard
          variant="error"
          title="Google Maps is not ready"
          message={mapError}
        />
      ) : null}

      {!mapError && showPermissionPrompt ? (
        <LocationPermissionCard
          variant="prompt"
          title="Enable location for faster discovery"
          message="Enable location to find nearby charging stations faster."
          primaryLabel="Allow Location"
          secondaryLabel="Maybe Later"
          onPrimary={handleLocateMe}
          onSecondary={() => setDismissedPrompt(true)}
        />
      ) : null}

      {!mapError && showDeniedState ? (
        <LocationPermissionCard
          variant="denied"
          title="Location access is off"
          message="Location access is disabled. You can still browse stations manually."
          primaryLabel="Retry"
          secondaryLabel="Browse Manually"
          onPrimary={handleLocateMe}
          onSecondary={() => setDismissedPrompt(true)}
        />
      ) : null}

      {!mapError && showUnsupportedState ? (
        <LocationPermissionCard
          variant="unsupported"
          title="Location is unavailable"
          message="Your browser does not support GPS access, but you can still explore charging stations on the map."
          secondaryLabel="Browse Manually"
          onSecondary={() => setDismissedPrompt(true)}
        />
      ) : null}

      {!mapError && !showDeniedState && !showUnsupportedState && showLocationError ? (
        <LocationPermissionCard
          variant="error"
          title="We could not get your location"
          message={locationError}
          primaryLabel="Try Again"
          secondaryLabel="Maybe Later"
          onPrimary={handleLocateMe}
          onSecondary={() => setDismissedPrompt(true)}
        />
      ) : null}

      {!mapError && stationsError ? (
        <LocationPermissionCard
          variant="error"
          title="Station data is unavailable"
          message={stationsError}
          primaryLabel="Try Again"
          secondaryLabel="Browse Map"
          onPrimary={loadStations}
          onSecondary={() => setStationsError('')}
        />
      ) : null}

      {isLocating ? (
        <div className="map-status-banner" aria-live="polite">
          <span className="map-status-spinner" aria-hidden="true" />
          Finding your current location...
        </div>
      ) : null}

      {!isLocating && stationsLoading ? (
        <div className="map-status-banner" aria-live="polite">
          <span className="map-status-spinner" aria-hidden="true" />
          Loading charging stations...
        </div>
      ) : null}

      {!stationsLoading && !stationsError && nearbyCount === 0 ? (
        <div className="map-empty-state" role="status">
          No nearby stations found yet. You can still pan around the map and try again later.
        </div>
      ) : null}

      {!previewStation && !routeState.active && !stationsLoading && !stationsError ? (
        <MapInfoCard
          station={null}
          currentLocation={location}
          nearbyCount={nearbyCount}
          onDirections={handleDirections}
          onLocateMe={handleLocateMe}
        />
      ) : null}

      <StationModal
        station={routeState.active ? null : previewStation}
        onClose={() => setPreviewStationId(null)}
        onDirections={handleDirections}
        onBook={(station) => setBookingStation(station)}
      />

      {routeState.active || routeState.error ? (
        <RoutePanel
          station={activeRouteStation || selectedStation}
          routeInfo={routeInfo}
          travelMode={routeState.travelMode}
          onTravelModeChange={(travelMode) => setRouteState((current) => ({
            ...current,
            travelMode,
            result: null,
            error: '',
          }))}
          onClose={handleCloseRoute}
          onRecenter={handleRecenterRoute}
          onOpenExternal={handleOpenExternalDirections}
          isLoading={routeState.loading}
          error={routeState.error}
        />
      ) : null}

      <BookingModal
        station={bookingStation}
        onClose={() => setBookingStation(null)}
        onSuccess={(booking, message) => {
          setBookingStation(null);
          setToast({ message: message || `Booking confirmed for ${booking.stationName}` });
        }}
      />

      <MapControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onLocateMe={handleLocateMe}
        onRecenterRoute={handleRecenterRoute}
        isLocating={isLocating}
        hasActiveRoute={routeState.active}
        disabled={!isLoaded}
      />

      {toast ? <BookingSuccessToast message={toast.message} onClose={() => setToast(null)} /> : null}
    </div>
  );
}

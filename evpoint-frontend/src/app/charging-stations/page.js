'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import BookingModal from '@/components/booking/BookingModal';
import BookingSuccessToast from '@/components/booking/BookingSuccessToast';
import SearchToolbar from '@/components/charging/SearchToolbar';
import FilterBar from '@/components/charging/FilterBar';
import StationList from '@/components/charging/StationList';
import StationModal from '@/components/charging/StationModal';
import { saveRouteIntent } from '@/lib/directionsIntent';
import { getStations } from '@/lib/stationApi';
import '@/styles/charging-stations.css';

const INITIAL_FILTERS = {
  location: 'All',
  rating: 'All',
  amenity: 'All',
  status: 'All',
};

export default function ChargingStationsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedStation, setSelectedStation] = useState(null);
  const [bookingStation, setBookingStation] = useState(null);
  const [toast, setToast] = useState(null);

  const loadStations = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getStations();
      setStations(response.data || []);
      setPageError('');
    } catch (error) {
      setStations([]);
      setPageError(error?.data?.message || 'We could not load charging stations right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStations();
  }, [loadStations]);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setFilters(INITIAL_FILTERS);
  };

  const handleDirections = (station) => {
    saveRouteIntent({
      stationId: station.id,
      autoStart: true,
    });
    router.push(`/dashboard?stationId=${station.id}&directions=1`);
  };

  const filteredStations = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return stations.filter((station) => {
      const matchesSearch = !normalizedSearch
        || station.name.toLowerCase().includes(normalizedSearch)
        || station.address.toLowerCase().includes(normalizedSearch)
        || station.city.toLowerCase().includes(normalizedSearch);

      const matchesLocation = filters.location === 'All' || station.city === filters.location;
      const matchesRating = filters.rating === 'All' || station.rating >= Number(filters.rating);
      const matchesAmenity = filters.amenity === 'All' || station.amenities.includes(filters.amenity);
      const matchesStatus = filters.status === 'All' || station.status === filters.status.toLowerCase();

      return matchesSearch && matchesLocation && matchesRating && matchesAmenity && matchesStatus;
    });
  }, [filters, searchTerm, stations]);

  return (
    <div className="charging-stations-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((value) => !value)}
        activeItem="stations"
      />

      <main className="charging-stations-content">
        <div className="charging-scroll-area">
          <div className="charging-container">
            <section className="cs-page-header">
              <div>
                <h1 className="cs-page-title">Charging Stations</h1>
                <p className="cs-page-subtitle">Browse live EV charging locations from Matara, Galle, and Colombo.</p>
              </div>
              <div className="cs-page-stat">
                <strong>{stations.length}</strong>
                <span>network stations</span>
              </div>
            </section>

            <div className="cs-toolbar-stack">
              <SearchToolbar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                onClear={handleClearSearch}
                onSearchSubmit={() => {}}
              />
              <FilterBar
                filters={filters}
                onFilterChange={handleFilterChange}
              />
            </div>

            {pageError ? (
              <section className="cs-feedback-panel error" role="alert">
                <div>
                  <div className="cs-feedback-title">We could not load charging stations</div>
                  <div className="cs-feedback-copy">{pageError}</div>
                </div>
                <button type="button" className="cs-btn-search" onClick={loadStations}>Try Again</button>
              </section>
            ) : null}

            {loading ? (
              <section className="cs-feedback-panel" aria-live="polite">
                <span className="cs-loading-spinner" aria-hidden="true" />
                <div>
                  <div className="cs-feedback-title">Loading stations</div>
                  <div className="cs-feedback-copy">Fetching live charging station data from the backend.</div>
                </div>
              </section>
            ) : filteredStations.length === 0 ? (
              <section className="cs-empty-state">
                <div className="cs-empty-icon">EV</div>
                <h2 className="cs-empty-title">No charging stations match those filters</h2>
                <p className="cs-empty-copy">
                  Try a different city, rating, status, or amenity to broaden the station list.
                </p>
                <button type="button" className="cs-btn-search" onClick={handleClearSearch}>Reset Filters</button>
              </section>
            ) : (
              <StationList
                stations={filteredStations}
                onViewClick={(station) => setSelectedStation(station)}
                onBookClick={(station) => setBookingStation(station)}
                onDirectionsClick={handleDirections}
              />
            )}
          </div>
        </div>
      </main>

      <StationModal
        station={selectedStation}
        onClose={() => setSelectedStation(null)}
        onDirections={(station) => {
          setSelectedStation(null);
          handleDirections(station);
        }}
        onBook={(station) => {
          setSelectedStation(null);
          setBookingStation(station);
        }}
      />

      <BookingModal
        station={bookingStation}
        onClose={() => setBookingStation(null)}
        onSuccess={(booking, message) => {
          setBookingStation(null);
          setToast({ message: message || `Booking confirmed for ${booking.stationName}` });
        }}
      />

      {toast ? <BookingSuccessToast message={toast.message} onClose={() => setToast(null)} /> : null}
    </div>
  );
}

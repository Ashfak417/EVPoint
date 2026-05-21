'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import ReservationTabs from '@/components/booking/ReservationTabs';
import BookingCard from '@/components/reservations/BookingCard';
import BookingDetailsModal from '@/components/booking/BookingDetailsModal';
import BookingSuccessToast from '@/components/booking/BookingSuccessToast';
import { bookAgain, cancelBooking, completeBooking, getBookingById, getMyBookings } from '@/lib/bookingApi';
import '@/styles/reservations.css';

const EMPTY_ACTION_STATE = { type: '', bookingId: null };

export default function MyReservationsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [detailsBooking, setDetailsBooking] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionState, setActionState] = useState(EMPTY_ACTION_STATE);
  const [toast, setToast] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getMyBookings();
      setBookings(response.data || []);
      setPageError('');
    } catch (error) {
      setBookings([]);
      setPageError(error?.data?.message || 'We could not load your reservations right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const counts = useMemo(() => ({
    upcoming: bookings.filter((booking) => booking.status === 'UPCOMING').length,
    completed: bookings.filter((booking) => booking.status === 'COMPLETED').length,
    canceled: bookings.filter((booking) => booking.status === 'CANCELED').length,
  }), [bookings]);

  const filteredBookings = useMemo(
    () => bookings.filter((booking) => booking.status.toLowerCase() === activeTab),
    [activeTab, bookings]
  );

  const handleView = async (bookingId) => {
    const current = bookings.find((item) => item.id === bookingId);
    if (current) {
      setDetailsBooking(current);
    }

    try {
      setDetailsLoading(true);
      const response = await getBookingById(bookingId);
      setDetailsBooking(response.data || current || null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    try {
      setActionState({ type: 'cancel', bookingId });
      const response = await cancelBooking(bookingId);
      await loadBookings();
      setToast({ message: response.message || 'Booking canceled successfully' });
    } catch (error) {
      setToast({ message: error?.data?.message || 'We could not cancel that booking.' });
    } finally {
      setActionState(EMPTY_ACTION_STATE);
    }
  };

  const handleComplete = async (bookingId) => {
    try {
      setActionState({ type: 'complete', bookingId });
      const response = await completeBooking(bookingId);
      await loadBookings();
      setToast({ message: response.message || 'Booking marked as completed' });
    } catch (error) {
      setToast({ message: error?.data?.message || 'We could not complete that booking.' });
    } finally {
      setActionState(EMPTY_ACTION_STATE);
    }
  };

  const handleBookAgain = async (bookingId) => {
    try {
      setActionState({ type: 'bookAgain', bookingId });
      const response = await bookAgain(bookingId);
      await loadBookings();
      setActiveTab('upcoming');
      setToast({ message: response.message || 'Booking created again successfully' });
    } catch (error) {
      setToast({ message: error?.data?.message || 'We could not create that booking again.' });
    } finally {
      setActionState(EMPTY_ACTION_STATE);
    }
  };

  return (
    <div className="res-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((value) => !value)}
        activeItem="reservations"
      />

      <main className="res-content">
        <div className="res-scroll-area">
          <div className="res-container">
            <section className="res-header">
              <div className="res-header-copy">
                <span className="res-eyebrow">Reservations</span>
                <h1 className="res-title">My Reservations</h1>
                <p className="res-subtitle">Manage upcoming sessions, review completed bookings, and reopen familiar charging trips in a tap.</p>
                <div className="res-header-note">
                  <span>Live backend booking data</span>
                  <span>Connected to your saved vehicles</span>
                </div>
              </div>

              <div className="res-header-stats">
                <div className="res-stat-card"><span>Upcoming</span><strong>{counts.upcoming}</strong></div>
                <div className="res-stat-card"><span>Completed</span><strong>{counts.completed}</strong></div>
                <div className="res-stat-card"><span>Canceled</span><strong>{counts.canceled}</strong></div>
              </div>
            </section>

            <ReservationTabs activeTab={activeTab} onChange={setActiveTab} counts={counts} />

            {pageError ? (
              <div className="res-empty" role="alert">
                <strong>We could not load your reservations.</strong>
                <div style={{ marginTop: '8px' }}>{pageError}</div>
              </div>
            ) : loading ? (
              <div className="res-empty">Loading your reservations...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="res-empty">No {activeTab} bookings found yet.</div>
            ) : (
              <div className="res-list">
                {filteredBookings.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    tab={activeTab}
                    onView={handleView}
                    onCancel={handleCancel}
                    onMarkCompleted={handleComplete}
                    onBookAgain={handleBookAgain}
                    actionState={actionState}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {detailsBooking && !detailsLoading ? (
        <BookingDetailsModal booking={detailsBooking} onClose={() => setDetailsBooking(null)} />
      ) : null}

      {toast ? (
        <BookingSuccessToast message={toast.message} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}

'use client';

import React, { createContext, useContext, useState } from 'react';
import { initialMockBookings } from '@/data/mockBookings';

const BookingsContext = createContext();

export function BookingsProvider({ children }) {
  const [bookings, setBookings] = useState(initialMockBookings);

  const addBooking = (bookingData) => {
    const newBooking = {
      ...bookingData,
      id: `BK${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      status: 'upcoming'
    };
    setBookings((prev) => [newBooking, ...prev]);
  };

  const updateBookingStatus = (id, newStatus) => {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === id ? { ...booking, status: newStatus } : booking
      )
    );
  };

  return (
    <BookingsContext.Provider value={{ bookings, addBooking, updateBookingStatus }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingsContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingsProvider');
  }
  return context;
}

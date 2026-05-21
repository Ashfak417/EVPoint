'use client';

import { BookingsProvider } from '@/context/BookingsContext';

export default function Providers({ children }) {
  return (
    <BookingsProvider>
      {children}
    </BookingsProvider>
  );
}

'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { MdCheckCircle, MdClose } from 'react-icons/md';

export default function BookingSuccessToast({ message = 'Booking confirmed', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), 3600);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="bk-success-toast" role="status" aria-live="polite">
      <MdCheckCircle className="bk-success-toast-icon" />
      <div className="bk-success-toast-copy">
        <strong>Booking confirmed</strong>
        <span>{message}</span>
      </div>
      <Link href="/my-reservations" className="bk-success-toast-link">View Reservations</Link>
      <button type="button" className="bk-success-toast-close" onClick={onClose} aria-label="Close toast">
        <MdClose />
      </button>
    </div>
  );
}

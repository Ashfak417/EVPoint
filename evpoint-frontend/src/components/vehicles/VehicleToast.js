'use client';

import { useEffect } from 'react';
import { MdCheckCircle, MdClose } from 'react-icons/md';

export default function VehicleToast({ title = 'Saved', message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), 3200);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="mv-toast" role="status" aria-live="polite">
      <MdCheckCircle style={{ fontSize: '1.45rem', color: '#34d399' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <strong>{title}</strong>
        <span style={{ opacity: 0.9, fontSize: '0.88rem' }}>{message}</span>
      </div>
      <button type="button" className="mv-toast-close" onClick={onClose} aria-label="Close toast">
        <MdClose style={{ fontSize: '1.2rem' }} />
      </button>
    </div>
  );
}

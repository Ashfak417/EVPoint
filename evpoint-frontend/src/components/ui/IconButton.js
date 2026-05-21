'use client';

export default function IconButton({ icon, onClick, label, className = '', disabled = false }) {
  return (
    <button
      type="button"
      className={`map-ctrl-btn ${className}`}
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
    >
      {icon}
    </button>
  );
}

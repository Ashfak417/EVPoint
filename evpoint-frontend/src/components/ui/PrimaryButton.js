'use client';

import '@/styles/auth.css';

/**
 * PrimaryButton
 * Reusable full-width CTA button matching the Figma dark-blue style.
 *
 * Props:
 *   label     – button text
 *   type      – "submit" | "button" (default "submit")
 *   loading   – boolean; shows spinner when true
 *   onClick   – optional click handler
 *   disabled  – boolean
 */
export default function PrimaryButton({
  label,
  type = 'submit',
  loading = false,
  onClick,
  disabled = false,
}) {
  return (
    <button
      type={type}
      className="primary-btn"
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {loading && <span className="btn-spinner" aria-hidden="true" />}
      {label}
    </button>
  );
}

'use client';

import '@/styles/auth.css';

/**
 * InputField
 * Reusable labeled text/email input.
 *
 * Props:
 *   id        – unique id (also used for htmlFor)
 *   label     – visible label text
 *   type      – input type (default "text")
 *   value     – controlled value
 *   onChange  – change handler
 *   placeholder
 *   error     – validation error string (empty = no error shown)
 *   autoComplete
 */
export default function InputField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  autoComplete,
}) {
  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="input-wrapper">
        <input
          id={id}
          type={type}
          className={`input-field${error ? ' error-field' : ''}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </div>
      {error && (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

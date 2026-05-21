'use client';

import { useState } from 'react';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import '@/styles/auth.css';

/**
 * PasswordField
 * Reusable password input with show/hide toggle (eye icon).
 *
 * Props:
 *   id        – unique id
 *   label     – visible label text
 *   value     – controlled value
 *   onChange  – change handler
 *   placeholder
 *   error     – validation error string
 *   autoComplete
 */
export default function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter your Password',
  error = '',
  autoComplete = 'current-password',
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="input-wrapper">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          className={`input-field has-right-icon${error ? ' error-field' : ''}`}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button
          type="button"
          className="password-toggle-btn"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          tabIndex={0}
        >
          {showPassword ? <HiEye size={20} /> : <HiEyeOff size={20} />}
        </button>
      </div>
      {error && (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

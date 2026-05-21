'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

export default function VehicleDropdown({
  id,
  label,
  value,
  onChange,
  onTouched,
  options,
  placeholder = 'Select...',
  error = '',
  helper = '',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const selected = useMemo(
    () => options.find((option) => option.value === value) || null,
    [options, value]
  );

  useEffect(() => {
    if (!open) return undefined;

    const onDocMouseDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        onTouched?.();
      }
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        onTouched?.();
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onTouched]);

  const selectValue = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
    onTouched?.();
    buttonRef.current?.focus();
  };

  return (
    <div className="mv-field" ref={rootRef}>
      <label className="mv-label" htmlFor={id}>
        {label}
      </label>

      {helper ? <div className="mv-help">{helper}</div> : null}

      <div className="mv-dd">
        <button
          id={id}
          ref={buttonRef}
          type="button"
          className={`mv-dd-trigger${error ? ' error' : ''}${open ? ' open' : ''}`}
          onClick={() => {
            setOpen((current) => {
              const next = !current;
              if (!next) onTouched?.();
              return next;
            });
          }}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <span className={`mv-dd-value${selected ? '' : ' placeholder'}`}>
            {selected ? selected.label : placeholder}
          </span>
          <FiChevronDown className={`mv-dd-chevron${open ? ' rotated' : ''}`} />
        </button>

        {open && (
          <div className="mv-dd-menu" role="listbox" aria-label={label}>
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`mv-dd-item${isSelected ? ' selected' : ''}`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => selectValue(option.value)}
                >
                  <span className="mv-dd-item-label">{option.label}</span>
                  {isSelected && <FiCheck className="mv-dd-check" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error ? (
        <div className="mv-error" role="alert">
          {error}
        </div>
      ) : null}
    </div>
  );
}

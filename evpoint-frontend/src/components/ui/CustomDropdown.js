'use client';

import { useEffect, useRef, useState } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

export default function CustomDropdown({ icon: Icon, options, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((option) => option.value === value) || options[0];

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setIsOpen(false);
  };

  return (
    <div className="cs-custom-dropdown" ref={dropdownRef}>
      <button
        type="button"
        className={`cs-dropdown-trigger ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen((current) => !current)}
      >
        {Icon ? <Icon className="cs-dropdown-icon" /> : null}
        <span className="cs-dropdown-text">{selectedOption.label}</span>
        <FiChevronDown className={`cs-dropdown-chevron ${isOpen ? 'rotated' : ''}`} />
      </button>

      {isOpen ? (
        <div className="cs-dropdown-menu">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`cs-dropdown-item ${value === option.value ? 'selected' : ''}`}
              onClick={() => handleSelect(option.value)}
            >
              <span className="cs-item-label">{option.label}</span>
              {value === option.value ? <FiCheck className="cs-check-icon" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

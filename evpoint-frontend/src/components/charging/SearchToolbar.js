'use client';

import { MdSearch } from 'react-icons/md';

export default function SearchToolbar({ searchTerm, onSearchChange, onClear, onSearchSubmit }) {
  return (
    <div className="cs-search-toolbar">
      <div className="cs-search-input-wrapper">
        <MdSearch className="cs-search-icon" />
        <input
          type="text"
          className="cs-search-input"
          placeholder="Search charging stations by name, address, or city"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && onSearchSubmit()}
        />
      </div>
      <button type="button" className="cs-btn-clear" onClick={onClear}>Clear</button>
      <button type="button" className="cs-btn-search" onClick={onSearchSubmit}>Search</button>
    </div>
  );
}

'use client';

import CustomDropdown from '@/components/ui/CustomDropdown';
import { HiLocationMarker } from 'react-icons/hi';
import { FaRegStar, FaWifi } from 'react-icons/fa';
import { FiFilter } from 'react-icons/fi';

const LOCATION_OPTIONS = [
  { value: 'All', label: 'All Locations' },
  { value: 'Matara', label: 'Matara' },
  { value: 'Galle', label: 'Galle' },
  { value: 'Colombo', label: 'Colombo' },
];

const RATING_OPTIONS = [
  { value: 'All', label: 'Any Rating' },
  { value: '4', label: '4+ Rating' },
  { value: '3', label: '3+ Rating' },
];

const AMENITIES_OPTIONS = [
  { value: 'All', label: 'Any Amenity' },
  { value: 'Free Wifi', label: 'Free Wifi' },
  { value: 'Restroom', label: 'Restroom' },
  { value: 'Cafe', label: 'Cafe' },
  { value: 'Parking', label: 'Parking' },
  { value: 'Air Pump', label: 'Air Pump' },
  { value: '24/7 Open', label: '24/7 Open' },
];

const STATUS_OPTIONS = [
  { value: 'All', label: 'Any Status' },
  { value: 'Available', label: 'Available' },
  { value: 'Occupied', label: 'Occupied' },
  { value: 'Maintenance', label: 'Maintenance' },
  { value: 'Closed', label: 'Closed' },
];

export default function FilterBar({ filters, onFilterChange }) {
  return (
    <div className="cs-filter-bar">
      <CustomDropdown
        icon={HiLocationMarker}
        options={LOCATION_OPTIONS}
        value={filters.location}
        onChange={(value) => onFilterChange('location', value)}
      />
      <CustomDropdown
        icon={FaRegStar}
        options={RATING_OPTIONS}
        value={filters.rating}
        onChange={(value) => onFilterChange('rating', value)}
      />
      <CustomDropdown
        icon={FaWifi}
        options={AMENITIES_OPTIONS}
        value={filters.amenity}
        onChange={(value) => onFilterChange('amenity', value)}
      />
      <CustomDropdown
        icon={FiFilter}
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={(value) => onFilterChange('status', value)}
      />
    </div>
  );
}

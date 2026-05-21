'use client';

import TimeSlotItem from './TimeSlotItem';

export default function TimeSlotGrid({ selectedDate, slots, loading, selectedTime, onSelectTime }) {
  if (!selectedDate) {
    return <div className="bk-slot-empty">Select a date to load available time slots.</div>;
  }

  if (loading) {
    return (
      <div className="bk-slot-skeleton-grid" aria-label="Loading time slots">
        {Array.from({ length: 10 }).map((_, index) => (
          <div key={`slot-skeleton-${index}`} className="bk-slot-skeleton" />
        ))}
      </div>
    );
  }

  if (!slots.length) {
    return <div className="bk-slot-empty">No slot data available for this day.</div>;
  }

  const bookableCount = slots.filter((slot) => slot.status !== 'full').length;

  return (
    <div className="bk-slot-wrap">
      <div className="bk-slot-legend">
        <span className="bk-legend-item"><i className="dot available" /> Available</span>
        <span className="bk-legend-item"><i className="dot limited" /> Limited</span>
        <span className="bk-legend-item"><i className="dot full" /> Full</span>
      </div>

      {bookableCount === 0 ? (
        <div className="bk-slot-empty error">No bookable slots are left for this date. Try another day.</div>
      ) : null}

      <div className="bk-slot-grid">
        {slots.map((slot, index) => (
          <TimeSlotItem
            key={`${slot.time}-${slot.status}`}
            slot={slot}
            selected={selectedTime === slot.time}
            onSelect={onSelectTime}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}

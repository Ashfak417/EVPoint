'use client';

import { useMemo, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function startOfDay(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate()
  );
}

function formatDayLabel(day) {
  return day.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function CalendarPicker({ selectedDate, onSelectDate, getDateMeta }) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(selectedDate || today));

  const monthLabel = useMemo(
    () => visibleMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [visibleMonth]
  );

  const canGoPrev = visibleMonth.getFullYear() > today.getFullYear()
    || (visibleMonth.getFullYear() === today.getFullYear() && visibleMonth.getMonth() > today.getMonth());

  const days = useMemo(() => {
    const first = startOfMonth(visibleMonth);
    const firstGridDay = new Date(first);
    firstGridDay.setDate(1 - first.getDay());

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(firstGridDay);
      day.setDate(firstGridDay.getDate() + index);
      return day;
    });
  }, [visibleMonth]);

  return (
    <div className="bk-calendar-shell">
      <div className="bk-calendar-header">
        <button
          type="button"
          className="bk-calendar-nav"
          onClick={() => {
            if (!canGoPrev) return;
            setVisibleMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
          }}
          disabled={!canGoPrev}
          aria-label="Previous month"
        >
          <FiChevronLeft />
        </button>

        <div className="bk-calendar-month">{monthLabel}</div>

        <button
          type="button"
          className="bk-calendar-nav"
          onClick={() => setVisibleMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
          aria-label="Next month"
        >
          <FiChevronRight />
        </button>
      </div>

      <div className="bk-calendar-weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="bk-calendar-weekday">{label}</div>
        ))}
      </div>

      <div className="bk-calendar-grid">
        {days.map((day) => {
          const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();
          const isToday = isSameDay(day, today);
          const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
          const isPast = startOfDay(day) < today;
          const meta = isCurrentMonth ? getDateMeta(day) : null;
          const isUnavailable = Boolean(meta?.isUnavailable);

          const className = [
            'bk-calendar-day',
            isCurrentMonth ? '' : 'outside',
            isToday ? 'today' : '',
            isSelected ? 'selected' : '',
            isPast ? 'past' : '',
            isUnavailable ? 'unavailable' : '',
          ].filter(Boolean).join(' ');

          return (
            <button
              key={`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`}
              type="button"
              className={className}
              onClick={() => {
                if (!isCurrentMonth || isPast || isUnavailable) return;
                onSelectDate(new Date(day));
              }}
              disabled={!isCurrentMonth || isPast || isUnavailable}
              aria-label={formatDayLabel(day)}
            >
              <span className="bk-day-number">{day.getDate()}</span>
              {isCurrentMonth && !isPast && meta?.hasAvailability ? (
                <span className={`bk-day-dot ${meta.tone === 'limited' ? 'limited' : 'available'}`} />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

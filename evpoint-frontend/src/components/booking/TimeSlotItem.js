'use client';

export default function TimeSlotItem({ slot, selected, onSelect, index }) {
  const isBookable = slot.status !== 'full';

  return (
    <button
      type="button"
      className={['bk-slot-item', `status-${slot.status}`, selected ? 'selected' : ''].filter(Boolean).join(' ')}
      disabled={!isBookable}
      onClick={() => {
        if (!isBookable) return;
        onSelect(slot.time);
      }}
      style={{ animationDelay: `${Math.min(index * 36, 280)}ms` }}
    >
      <span className="bk-slot-time">{slot.time}</span>
      {slot.status === 'limited' ? <span className="bk-slot-pill">Few left</span> : null}
      {slot.status === 'full' ? <span className="bk-slot-pill full">Full</span> : null}
    </button>
  );
}

'use client';

const TABS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'canceled', label: 'Canceled' },
];

export default function ReservationTabs({ activeTab, onChange, counts }) {
  return (
    <div className="res-toolbar-dock">
      <div className="res-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`res-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => onChange(tab.key)}
          >
            <span>{tab.label}</span>
            <span className="res-tab-count">{counts?.[tab.key] ?? 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

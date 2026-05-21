'use client';

export default function SidebarItem({ icon, label, active = false, onClick }) {
  return (
    <button
      className={`sidebar-item${active ? ' active' : ''}`}
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      type="button"
    >
      <span className="sidebar-item-icon">{icon}</span>
      <span className="sidebar-item-label">{label}</span>
    </button>
  );
}

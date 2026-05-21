'use client';

import { useRouter } from 'next/navigation';
import {
  MdMap,
  MdEvStation,
  MdDirectionsCar,
  MdCalendarToday,
  MdPayment,
  MdNotifications,
  MdSettings,
  MdSupportAgent,
  MdChevronLeft,
  MdChevronRight,
} from 'react-icons/md';
import { BsLightningFill } from 'react-icons/bs';
import SidebarItem from './SidebarItem';
import UserProfileCard from './UserProfileCard';
import { useAuth } from '@/context/AuthContext';
import '@/styles/dashboard.css';

const NAV_ITEMS = [
  { id: 'map', label: 'Map', icon: <MdMap />, href: '/dashboard' },
  { id: 'vehicles', label: 'My Vehicles', icon: <MdDirectionsCar />, href: '/my-vehicles' },
  { id: 'stations', label: 'Charging Stations', icon: <MdEvStation />, href: '/charging-stations' },
  { id: 'reservations', label: 'My Reservations', icon: <MdCalendarToday />, href: '/my-reservations' },
  { id: 'payments', label: 'Payments', icon: <MdPayment /> },
  { id: 'notifications', label: 'Notifications', icon: <MdNotifications />, dividerBefore: true },
  { id: 'settings', label: 'Settings', icon: <MdSettings /> },
  { id: 'support', label: 'Support', icon: <MdSupportAgent /> },
];

export default function Sidebar({ isOpen, onToggle, activeItem = 'map', onItemClick = () => {} }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const profileName = user?.fullName?.trim() || 'EVPoint User';
  const profileEmail = user?.email?.trim() || 'Signed in';

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const handleNavigation = (item) => {
    onItemClick(item.id);

    if (item.href) {
      router.push(item.href);
    }
  };

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'collapsed'}`} aria-label="Main navigation">
      <div className="sidebar-header">
        {isOpen && (
          <a className="sidebar-logo" href="/dashboard" aria-label="EVPoint home">
            <div className="logo-icon-wrap">
              <BsLightningFill />
            </div>
            <span className="logo-text">EVPoint</span>
          </a>
        )}

        <button
          className="sidebar-toggle-btn"
          onClick={onToggle}
          aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          title={isOpen ? 'Collapse' : 'Expand'}
          type="button"
        >
          {isOpen ? <MdChevronLeft /> : <MdChevronRight />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <div key={item.id}>
            {item.dividerBefore && <div className="sidebar-divider" role="separator" />}
            <SidebarItem
              icon={item.icon}
              label={item.label}
              active={activeItem === item.id}
              onClick={() => handleNavigation(item)}
            />
          </div>
        ))}
      </nav>

      <UserProfileCard
        name={profileName}
        email={profileEmail}
        onLogout={handleLogout}
        isSidebarOpen={isOpen}
      />
    </aside>
  );
}

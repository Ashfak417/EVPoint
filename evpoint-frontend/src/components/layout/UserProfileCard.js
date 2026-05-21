'use client';

import { useEffect, useRef, useState } from 'react';
import {
  MdChevronRight,
  MdOutlineBadge,
  MdOutlineSettings,
  MdOutlineSupportAgent,
  MdOutlineLogout,
  MdOutlineVerifiedUser,
} from 'react-icons/md';

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'EV';
}

const MENU_ITEMS = [
  { id: 'account', label: 'Account Overview', description: 'Profile and identity', icon: MdOutlineBadge, tag: 'Soon' },
  { id: 'preferences', label: 'Preferences', description: 'Theme and alerts', icon: MdOutlineSettings, tag: 'Soon' },
  { id: 'support', label: 'Help & Support', description: 'Get assistance', icon: MdOutlineSupportAgent, tag: 'Soon' },
];

export default function UserProfileCard({
  name = 'EVPoint User',
  email = 'Signed in',
  onLogout,
  isSidebarOpen = true,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isSidebarOpen) {
      setMenuOpen(false);
    }
  }, [isSidebarOpen]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (!cardRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (!isSidebarOpen) {
      return;
    }

    setMenuOpen((value) => !value);
  };

  return (
    <div className={`sidebar-profile-wrap${menuOpen ? ' menu-open' : ''}`} ref={cardRef}>
      <div
        className="sidebar-user-card"
        role={isSidebarOpen ? 'button' : undefined}
        tabIndex={isSidebarOpen ? 0 : -1}
        onClick={toggleMenu}
        onKeyDown={(event) => {
          if ((event.key === 'Enter' || event.key === ' ') && isSidebarOpen) {
            event.preventDefault();
            toggleMenu();
          }
        }}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
      >
        <div className="user-avatar-wrap" aria-hidden="true">
          {getInitials(name)}
        </div>

        <div className="user-info">
          <span className="user-welcome">Welcome back</span>
          <span className="user-name">{name}</span>
        </div>

        <button
          type="button"
          className={`user-expand-btn${menuOpen ? ' open' : ''}`}
          aria-label="Profile options"
          aria-expanded={menuOpen}
          onClick={(event) => {
            event.stopPropagation();
            toggleMenu();
          }}
        >
          <MdChevronRight />
        </button>
      </div>

      {menuOpen && isSidebarOpen && (
        <div className="profile-menu" role="menu" aria-label="Account menu">
          <div className="profile-menu-header">
            <div className="profile-menu-avatar" aria-hidden="true">
              {getInitials(name)}
            </div>
            <div className="profile-menu-copy">
              <div className="profile-menu-title-row">
                <span className="profile-menu-name">{name}</span>
                <span className="profile-menu-badge">
                  <MdOutlineVerifiedUser />
                  Active
                </span>
              </div>
              <span className="profile-menu-email">{email}</span>
            </div>
          </div>

          <div className="profile-menu-section">
            {MENU_ITEMS.map(({ id, label, description, icon: Icon, tag }) => (
              <button
                key={id}
                type="button"
                className="profile-menu-item"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
              >
                <span className="profile-menu-item-icon">
                  <Icon />
                </span>
                <span className="profile-menu-item-copy">
                  <span className="profile-menu-item-title-row">
                    <span className="profile-menu-item-label">{label}</span>
                    <span className="profile-menu-item-tag">{tag}</span>
                  </span>
                  <span className="profile-menu-item-description">{description}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="profile-menu-footer">
            <button
              type="button"
              className="profile-menu-logout"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onLogout?.();
              }}
            >
              <span className="profile-menu-item-icon logout">
                <MdOutlineLogout />
              </span>
              <span className="profile-menu-item-copy">
                <span className="profile-menu-item-label">Log out</span>
                <span className="profile-menu-item-description">End this session securely</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

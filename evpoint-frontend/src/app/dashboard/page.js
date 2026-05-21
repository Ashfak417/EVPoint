'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/layout/Sidebar';
import '@/styles/dashboard.css';

const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => (
    <div className="map-page-loading">
      <div className="map-page-loading-card">
        <div className="map-status-spinner" aria-hidden="true" />
        <span>Loading map experience...</span>
      </div>
    </div>
  ),
});

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="dashboard-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((value) => !value)}
        activeItem="map"
        onItemClick={() => {}}
      />

      <MapView />
    </div>
  );
}

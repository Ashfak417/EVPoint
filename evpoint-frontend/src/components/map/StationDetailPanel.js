'use client';

import { useState } from 'react';
import { 
  MdClose, MdLocationOn, MdDirectionsCar, MdNavigation, MdExpandMore, MdExpandLess,
  MdWc, MdWeekend, MdRestaurant, MdWifi, MdMovie, MdAir, MdStorefront, MdBuild
} from 'react-icons/md';
import { BsStarFill, BsStarHalf, BsStar } from 'react-icons/bs';

const MOCK = {
  rating: 4.5,
  reviewCount: 128,
  distance: '1.6 km',
  driveTime: '5 mins',
  image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=500&h=220&fit=crop&q=80',
  about: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi.',
  activationType: 'NFC',
  cost: 'Payment is required',
  hours: [
    { day: 'Monday', times: '00:00 – 00:00' },
    { day: 'Tuesday', times: '00:00 – 00:00' },
    { day: 'Wednesday', times: '00:00 – 00:00' },
    { day: 'Thursday', times: '00:00 – 00:00' },
    { day: 'Friday', times: '00:00 – 00:00' },
    { day: 'Saturday', times: '00:00 – 00:00' },
    { day: 'Sunday', times: '00:00 – 00:00' },
  ],
  amenities: [
    { icon: <MdWc />, label: 'Restrooms' },
    { icon: <MdWeekend />, label: 'Lounge area' },
    { icon: <MdRestaurant />, label: 'Restaurant' },
    { icon: <MdWifi />, label: 'Wi-Fi' },
    { icon: <MdMovie />, label: 'Entertainment' },
    { icon: <MdAir />, label: 'Air for Tyres' },
    { icon: <MdStorefront />, label: 'Shop' },
    { icon: <MdBuild />, label: 'Maintenance' },
  ],
};

function Stars({ rating }) {
  return (
    <div className="sdp-stars">
      {[1, 2, 3, 4, 5].map((i) => {
        if (i <= Math.floor(rating)) return <BsStarFill key={i} className="sdp-star filled" />;
        if (i === Math.ceil(rating) && rating % 1 >= 0.5) return <BsStarHalf key={i} className="sdp-star half" />;
        return <BsStar key={i} className="sdp-star" />;
      })}
    </div>
  );
}

export default function StationDetailPanel({ station, onClose }) {
  const [activeTab, setActiveTab] = useState('Info');
  const [hoursOpen, setHoursOpen] = useState(true);
  const [readMore, setReadMore] = useState(false);

  if (!station) return null;

  return (
    <div className="sdp-panel" role="dialog" aria-label={`Details for ${station.name}`}>
      {/* Close */}
      <button className="sdp-close-btn" onClick={onClose} aria-label="Close panel">
        <MdClose />
      </button>

      <div className="sdp-scroll">
        {/* Hero image */}
        <div className="sdp-hero">
          <img src={MOCK.image} alt={station.name} className="sdp-hero-img"
            onError={(e) => { e.target.style.display = 'none'; }} />
        </div>

        <div className="sdp-body">
          <h2 className="sdp-name">{station.name}</h2>
          <p className="sdp-addr">{station.address}</p>

          {/* Rating row */}
          <div className="sdp-rating-row">
            <span className="sdp-rating-num">{MOCK.rating}</span>
            <Stars rating={MOCK.rating} />
            <span className="sdp-review-count">({MOCK.reviewCount} reviews)</span>
          </div>

          {/* Badges */}
          <div className="sdp-badges">
            <span className={`sdp-status ${station.status}`}>
              {station.status === 'available' ? 'Available' : 'Busy'}
            </span>
            <span className="sdp-meta-pill"><MdLocationOn /> {MOCK.distance}</span>
            <span className="sdp-meta-pill"><MdDirectionsCar /> {MOCK.driveTime}</span>
          </div>

          {/* Action buttons */}
          <div className="sdp-actions">
            <button className="sdp-btn-primary"><MdNavigation /> Get Direction</button>
            <button className="sdp-btn-outline">Route Planner</button>
          </div>

          {/* Tabs */}
          <div className="sdp-tabs" role="tablist">
            {['Info', 'Chargers', 'Reviews'].map((t) => (
              <button key={t} role="tab" aria-selected={activeTab === t}
                className={`sdp-tab${activeTab === t ? ' active' : ''}`}
                onClick={() => setActiveTab(t)}>{t}</button>
            ))}
          </div>

          {/* Info Tab */}
          {activeTab === 'Info' && (
            <div className="sdp-info-tab">
              <h3 className="sdp-sec-title">About</h3>
              <p className="sdp-about">
                {readMore ? MOCK.about : MOCK.about.slice(0, 130) + '...'}
                <button className="sdp-readmore" onClick={() => setReadMore(!readMore)}>
                  {readMore ? ' Show less' : ' Read more...'}
                </button>
              </p>

              <div className="sdp-table">
                <div className="sdp-table-row">
                  <span>Activation Type</span><span><strong>NFC</strong></span>
                </div>
                <div className="sdp-table-row">
                  <span>Cost</span><span>Payment is required</span>
                </div>
              </div>

              {/* Hours */}
              <button className="sdp-hours-toggle" onClick={() => setHoursOpen(v => !v)}>
                <span><span className="sdp-open-dot" /> Open · 24 hours</span>
                {hoursOpen ? <MdExpandLess /> : <MdExpandMore />}
              </button>
              {hoursOpen && (
                <div className="sdp-hours">
                  {MOCK.hours.map((h, i) => (
                    <div key={i} className="sdp-hours-row">
                      <span className="sdp-hours-day">{h.day}</span>
                      <span className="sdp-hours-time">{h.times}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Amenities */}
              <h3 className="sdp-sec-title">Amenities</h3>
              <div className="sdp-amenities">
                {MOCK.amenities.map((a, i) => (
                  <div key={i} className="sdp-amenity-item">
                    <span className="sdp-amenity-icon" style={{ color: '#3b5bdb', display: 'flex', fontSize: '1.2rem' }}>{a.icon}</span>
                    <span className="sdp-amenity-label">{a.label}</span>
                  </div>
                ))}
              </div>

              {/* Location */}
              <h3 className="sdp-sec-title">Location</h3>
              <div className="sdp-location-box">
                <div className="sdp-location-map-placeholder">
                  <span className="sdp-location-pin-icon">📍</span>
                  <p className="sdp-location-addr-text">{station.address}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Chargers' && (
            <div className="sdp-empty-tab">
              <p>Charger details coming soon</p>
            </div>
          )}
          {activeTab === 'Reviews' && (
            <div className="sdp-empty-tab">
              <p>No reviews yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

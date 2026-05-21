const STATUS_LABELS = {
  available: 'Available',
  occupied: 'Occupied',
  maintenance: 'Maintenance',
  closed: 'Closed',
};

const STATUS_COLORS = {
  available: '#16a34a',
  occupied: '#ea580c',
  maintenance: '#7b8aa5',
  closed: '#dc2626',
};

function buildStationPinSvg(color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="82" viewBox="0 0 64 82" fill="none">
      <path d="M32 80C32 80 4 54.719 4 30C4 13.431 16.984 0 33 0C49.016 0 62 13.431 62 30C62 54.719 32 80 32 80Z" fill="${color}"/>
      <rect x="18.5" y="13" width="27" height="37" rx="5.5" fill="white"/>
      <rect x="23" y="18" width="11" height="14" rx="2.5" fill="${color}"/>
      <path d="M41.5 20V44.5" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M41.5 22.5C46.5 22.5 46.5 27 46.5 30V38.5" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M44.75 40.5V47" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>
      <text x="25.3" y="45" fill="${color}" font-size="11" font-weight="800" font-family="Inter, Arial, sans-serif">EV</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createLegacyMarker(station, isSelected, onSelect) {
  const color = STATUS_COLORS[station.status] || '#4f46e5';
  const size = isSelected ? 56 : 50;

  const marker = new window.google.maps.Marker({
    map: null,
    position: { lat: station.lat, lng: station.lng },
    title: station.name,
    icon: {
      url: buildStationPinSvg(color),
      scaledSize: new window.google.maps.Size(size, Math.round(size * 1.28)),
      anchor: new window.google.maps.Point(size / 2, Math.round(size * 1.28)),
    },
    zIndex: isSelected ? 1500 : 900,
  });

  const listener = marker.addListener('click', () => onSelect?.(station));

  marker.__cleanup = () => {
    listener.remove();
    marker.setMap(null);
  };

  return marker;
}

export default function createStationMarker(AdvancedMarkerElement, map, station, isSelected, onSelect) {
  if (!AdvancedMarkerElement) {
    const marker = createLegacyMarker(station, isSelected, onSelect);
    marker.setMap(map);
    return marker;
  }

  const content = document.createElement('button');
  content.type = 'button';
  content.className = `ev-station-marker ${station.status}${isSelected ? ' selected' : ''}`;
  content.setAttribute('aria-label', `${station.name}, ${STATUS_LABELS[station.status] || 'Station'}`);
  content.innerHTML = `<img class="ev-station-marker-img" alt="" src="${buildStationPinSvg(STATUS_COLORS[station.status] || '#4f46e5')}" />`;

  const marker = new AdvancedMarkerElement({
    map,
    position: { lat: station.lat, lng: station.lng },
    content,
    title: station.name,
    zIndex: isSelected ? 1500 : 900,
  });

  const handleSelect = () => onSelect?.(station);
  content.addEventListener('click', handleSelect);

  marker.__cleanup = () => {
    content.removeEventListener('click', handleSelect);
    marker.map = null;
  };

  return marker;
}

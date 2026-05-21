function createCurrentLocationSvg() {
  const svg = `
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="23" cy="23" r="18" fill="url(#glow)" fill-opacity="0.36"/>
      <circle cx="23" cy="23" r="12" fill="#DBEAFE" fill-opacity="0.9"/>
      <circle cx="23" cy="23" r="8.5" fill="#2563EB" stroke="white" stroke-width="3"/>
      <defs>
        <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(23 23) rotate(90) scale(18)">
          <stop stop-color="#60A5FA"/>
          <stop offset="1" stop-color="#60A5FA" stop-opacity="0"/>
        </radialGradient>
      </defs>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createLegacyCurrentLocationMarker(position) {
  const marker = new window.google.maps.Marker({
    map: null,
    position,
    title: 'Your current location',
    optimized: true,
    icon: {
      url: createCurrentLocationSvg(),
      scaledSize: new window.google.maps.Size(46, 46),
      anchor: new window.google.maps.Point(23, 23),
    },
    zIndex: 2000,
  });

  marker.__cleanup = () => {
    marker.setMap(null);
  };

  return marker;
}

export default function createCurrentLocationMarker(AdvancedMarkerElement, map, position) {
  if (!AdvancedMarkerElement) {
    const marker = createLegacyCurrentLocationMarker(position);
    marker.setMap(map);
    return marker;
  }

  const content = document.createElement('div');
  content.className = 'ev-current-marker';
  content.innerHTML = `
    <div class="ev-current-marker-pulse"></div>
    <div class="ev-current-marker-shell">
      <div class="ev-current-marker-core"></div>
    </div>
  `;

  const marker = new AdvancedMarkerElement({
    map,
    position,
    content,
    title: 'Your current location',
    zIndex: 2000,
    anchorLeft: '-50%',
    anchorTop: '-50%',
  });

  marker.__cleanup = () => {
    marker.map = null;
  };

  return marker;
}

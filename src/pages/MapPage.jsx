import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Navbar from '../components/Navbar';
import './MapPage.css';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// City coordinates lookup
const CITY_COORDS = {
  'new york': [40.7128, -74.006],
  'los angeles': [34.0522, -118.2437],
  'chicago': [41.8781, -87.6298],
  'houston': [29.7604, -95.3698],
  'phoenix': [33.4484, -112.074],
  'philadelphia': [39.9526, -75.1652],
  'san antonio': [29.4241, -98.4936],
  'san diego': [32.7157, -117.1611],
  'dallas': [32.7767, -96.797],
  'san jose': [37.3382, -121.8863],
  'austin': [30.2672, -97.7431],
  'jacksonville': [30.3322, -81.6557],
  'seattle': [47.6062, -122.3321],
  'denver': [39.7392, -104.9903],
  'boston': [42.3601, -71.0589],
  'nashville': [36.1627, -86.7816],
  'detroit': [42.3314, -83.0458],
  'portland': [45.5051, -122.675],
  'memphis': [35.1495, -90.049],
  'oklahoma': [35.4676, -97.5164],
  'london': [51.5074, -0.1278],
  'paris': [48.8566, 2.3522],
  'tokyo': [35.6762, 139.6503],
  'sydney': [-33.8688, 151.2093],
  'mumbai': [19.076, 72.8777],
  'delhi': [28.7041, 77.1025],
  'berlin': [52.52, 13.405],
  'toronto': [43.6532, -79.3832],
  'dubai': [25.2048, 55.2708],
  'singapore': [1.3521, 103.8198],
};

function getCityCoords(cityName) {
  if (!cityName) return null;
  const lower = String(cityName).toLowerCase().trim();
  for (const [key, coords] of Object.entries(CITY_COORDS)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

export default function MapPage() {
  const { tableData } = useApp();
  const navigate = useNavigate();

  const cityKey = tableData[0]
    ? Object.keys(tableData[0]).find(k => /city|location|place/i.test(k))
    : null;

  const nameKey = tableData[0]
    ? Object.keys(tableData[0]).find(k => /name/i.test(k)) || Object.keys(tableData[0])[0]
    : 'name';

  // Group employees by city
  const cityGroups = {};
  if (cityKey) {
    tableData.forEach(row => {
      const city = row[cityKey];
      const coords = getCityCoords(city);
      if (coords) {
        const key = String(city).toLowerCase().trim();
        if (!cityGroups[key]) {
          cityGroups[key] = { city, coords, employees: [] };
        }
        cityGroups[key].employees.push(row);
      }
    });
  }

  const markers = Object.values(cityGroups);
  const mappedCount = markers.reduce((s, g) => s + g.employees.length, 0);

  return (
    <div className="page-bg">
      <Navbar />
      <div className="map-container">
        <button className="back-btn" onClick={() => navigate('/list')}>← Back to List</button>
        <div className="map-header">
          <h2>⊕ <span>Employee</span> Locations</h2>
          <p>{mappedCount} employees across {markers.length} cities</p>
        </div>

        {!cityKey ? (
          <div className="no-city">
            <p>No city/location field found in the data.</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', opacity: 0.5 }}>
              Available fields: {tableData[0] ? Object.keys(tableData[0]).join(', ') : 'none'}
            </p>
          </div>
        ) : (
          <div className="map-layout">
            <div className="map-wrapper">
              <MapContainer
                center={[20, 0]}
                zoom={2}
                style={{ height: '500px', width: '100%', borderRadius: '12px' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {markers.map((group, i) => (
                  <CircleMarker
                    key={i}
                    center={group.coords}
                    radius={Math.min(8 + group.employees.length * 2, 24)}
                    pathOptions={{ fillColor: '#d4af37', color: '#0d0720', weight: 2, fillOpacity: 0.85 }}
                  >
                    <Popup>
                      <div className="popup-content">
                        <strong>{group.city}</strong>
                        <br />
                        {group.employees.length} employee{group.employees.length !== 1 ? 's' : ''}
                        <ul style={{ margin: '6px 0 0 0', paddingLeft: '1rem', fontSize: '0.85rem' }}>
                          {group.employees.slice(0, 5).map((e, j) => (
                            <li key={j}>{e[nameKey]}</li>
                          ))}
                          {group.employees.length > 5 && <li>+{group.employees.length - 5} more</li>}
                        </ul>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>

            <div className="city-list">
              <h4>Cities</h4>
              {markers.length === 0 ? (
                <p className="no-match">No cities could be mapped.</p>
              ) : (
                markers.map((group, i) => (
                  <div key={i} className="city-item">
                    <div className="city-dot" />
                    <div>
                      <span className="city-name">{group.city}</span>
                      <span className="city-count">{group.employees.length} emp.</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

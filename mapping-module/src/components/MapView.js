import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Popup, Circle, LayersControl, Marker, Tooltip, useMapEvents } from 'react-leaflet';
import HeatmapLayer from './HeatmapLayer';
import ReportModal from './ReportModal';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const MapView = ({ filters }) => {
  const [events, setEvents] = React.useState([]);
  const [mapCenter] = React.useState([22.9734, 78.6569]); // Center of India
  const [zoom] = React.useState(5);
  const [selectedEvent, setSelectedEvent] = React.useState(null);
  const [weatherData, setWeatherData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [clickPos, setClickPos] = React.useState(null);
  const [weatherError, setWeatherError] = React.useState("");
  const [weatherStatus, setWeatherStatus] = React.useState(null);
  const [showReportModal, setShowReportModal] = React.useState(false);
  const [pickMode, setPickMode] = React.useState(false);
  const [pickLocation, setPickLocation] = React.useState(null); // [lat,lng]
  const [reports, setReports] = React.useState([]);

  const fetchWeatherData = async (lat, lng) => {
    setLoading(true);
    setWeatherError("");
    try {
      const key = process.env.REACT_APP_OWM_API_KEY;
      if (!key || key.trim() === "") {
        setWeatherData(null);
        setWeatherError("Missing OpenWeatherMap API key. Add REACT_APP_OWM_API_KEY in .env and restart the dev server.");
        return;
      }
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${key}&units=metric`;
      const response = await fetch(url);
      setWeatherStatus(response.status);
      if (!response.ok) throw new Error('Weather data not available');
      const data = await response.json();
      setWeatherData(data);
    } catch (error) {
      console.error('Error fetching weather data:', error);
      setWeatherData(null);
      setWeatherError("Weather unavailable for this point right now. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  // Handle map clicks to fetch weather at any location
  function ClickWeatherHandler() {
    useMapEvents({
      click: (e) => {
        const { lat, lng } = e.latlng;
        if (pickMode) {
          setPickLocation([lat, lng]);
          setPickMode(false);
          setShowReportModal(true);
          return;
        }
        setClickPos([lat, lng]);
        setSelectedEvent({ country: `${lat.toFixed(3)}, ${lng.toFixed(3)}` });
        fetchWeatherData(lat, lng);
      },
    });
    return null;
  }

  // Enhanced global disaster events dataset
  useEffect(() => {
    console.log('Filters changed:', filters);
    const sample = [
      // Asia
      { id: 1,  type: 'flood',      location: [23.8859, 90.3563],  country: 'Bangladesh',    title: 'Monsoon Flooding',        date: '2025-09-10', severity: 'high' },
      { id: 2,  type: 'cyclone',    location: [14.5995, 120.9842], country: 'Philippines',   title: 'Super Typhoon',           date: '2025-09-11', severity: 'high' },
      { id: 3,  type: 'earthquake', location: [35.6762, 139.6503], country: 'Japan',         title: 'Seismic Activity',        date: '2025-09-05', severity: 'high' },
      { id: 4,  type: 'fire',       location: [19.0760, 72.8777],  country: 'India',         title: 'Coastal Wildfire',        date: '2025-09-09', severity: 'medium' },
      { id: 5,  type: 'tsunami',    location: [3.1390, 101.6869],  country: 'Indonesia',     title: 'Tsunami Alert',           date: '2025-09-07', severity: 'high' },
      { id: 6,  type: 'landslide',  location: [30.3753, 69.3451], country: 'Pakistan',      title: 'Mountain Landslide',      date: '2025-09-06', severity: 'medium' },
      
      // Africa
      { id: 7,  type: 'drought',    location: [1.2921, 36.8219],   country: 'Kenya',         title: 'Severe Drought',          date: '2025-09-12', severity: 'high' },
      { id: 8,  type: 'flood',      location: [6.5244, 3.3792],    country: 'Nigeria',       title: 'Flash Floods',            date: '2025-09-08', severity: 'medium' },
      { id: 9,  type: 'cyclone',    location: [-18.7669, 46.8691], country: 'Madagascar',    title: 'Cyclone Warning',         date: '2025-09-05', severity: 'high' },
      
      // Europe
      { id: 10, type: 'heatwave',   location: [51.5074, -0.1278],  country: 'United Kingdom', title: 'Record Heatwave',         date: '2025-09-07', severity: 'high' },
      { id: 11, type: 'flood',      location: [48.8566, 2.3522],   country: 'France',        title: 'River Flooding',          date: '2025-09-03', severity: 'medium' },
      { id: 12, type: 'wildfire',   location: [40.4168, -3.7038],  country: 'Spain',         title: 'Forest Fires',            date: '2025-09-04', severity: 'high' },
      
      // North America
      { id: 13, type: 'hurricane',  location: [29.7604, -95.3698], country: 'USA',           title: 'Category 4 Hurricane',    date: '2025-09-11', severity: 'high' },
      { id: 14, type: 'tornado',    location: [35.4676, -97.5164], country: 'USA',           title: 'Tornado Outbreak',        date: '2025-09-09', severity: 'high' },
      { id: 15, type: 'wildfire',   location: [49.2827, -123.1207],country: 'Canada',        title: 'Wildfire Emergency',      date: '2025-09-02', severity: 'high' },
      { id: 16, type: 'volcano',    location: [19.4326, -99.1332], country: 'Mexico',        title: 'Volcanic Activity',       date: '2025-09-01', severity: 'medium' },
      
      // South America
      { id: 17, type: 'flood',      location: [-12.0464,-77.0428], country: 'Peru',          title: 'Coastal Flooding',        date: '2025-09-06', severity: 'medium' },
      { id: 18, type: 'landslide',  location: [-12.0464,-77.0428], country: 'Colombia',      title: 'Mudslide',                date: '2025-09-05', severity: 'high' },
      { id: 19, type: 'earthquake', location: [-33.4489,-70.6693], country: 'Chile',         title: 'Major Earthquake',        date: '2025-09-04', severity: 'high' },
      
      // Oceania
      { id: 20, type: 'cyclone',    location: [-33.8688,151.2093], country: 'Australia',     title: 'Cyclone Warning',         date: '2025-09-04', severity: 'high' },
      { id: 21, type: 'bushfire',   location: [-35.2809,149.1300], country: 'Australia',     title: 'Bushfire Emergency',       date: '2025-09-03', severity: 'high' },
      { id: 22, type: 'flood',      location: [-36.8485,174.7633], country: 'New Zealand',   title: 'Flash Floods',            date: '2025-09-02', severity: 'medium' },
      
      // Additional global events
      { id: 23, type: 'earthquake', location: [38.7223, -122.5892],country: 'USA',           title: 'California Quake',         date: '2025-09-08', severity: 'high' },
      { id: 24, type: 'typhoon',    location: [25.0330, 121.5654], country: 'Taiwan',        title: 'Super Typhoon',           date: '2025-09-07', severity: 'high' },
      { id: 25, type: 'flood',      location: [22.3193, 114.1694], country: 'Hong Kong',     title: 'Monsoon Rains',           date: '2025-09-06', severity: 'medium' },
      { id: 26, type: 'avalanche',  location: [46.8182, 8.2275],   country: 'Switzerland',   title: 'Avalanche Warning',        date: '2025-09-05', severity: 'medium' },
    ];

    // Helper: keep only India bounding box events
    const inIndia = ([lat, lng]) => lat >= 6.0 && lat <= 37.5 && lng >= 68.0 && lng <= 97.5;

    // Prefer India-centric demo points by adding a few inside India
    const indiaExtras = [
      { id: 101, type: 'flood',      location: [28.6139, 77.2090], country: 'India', title: 'Yamuna Flood Alert',    date: '2025-09-10', severity: 'medium' },
      { id: 102, type: 'cyclone',    location: [17.3850, 78.4867], country: 'India', title: 'Cyclone Watch (Bay)',   date: '2025-09-11', severity: 'high' },
      { id: 103, type: 'earthquake', location: [23.0225, 72.5714], country: 'India', title: 'Mild Tremors',          date: '2025-09-09', severity: 'low' },
      { id: 104, type: 'wildfire',   location: [11.0168, 76.9558], country: 'India', title: 'Forest Fire (Nilgiri)', date: '2025-09-08', severity: 'medium' },
      { id: 105, type: 'storm',      location: [13.0827, 80.2707], country: 'India', title: 'Coastal Storm Chennai', date: '2025-09-07', severity: 'medium' },
      { id: 106, type: 'tsunami',    location: [9.9252, 78.1198],  country: 'India', title: 'Tsunami Drill',         date: '2025-09-06', severity: 'low' },
    ];

    // Merge and filter to India only
    let filtered = [...sample, ...indiaExtras].filter(e => inIndia(e.location));
    if (filters.eventTypes && filters.eventTypes.length > 0) {
      filtered = filtered.filter(e => filters.eventTypes.includes(e.type));
    }

    // Filter by date range
    if (filters.startDate || filters.endDate) {
      const start = filters.startDate ? new Date(filters.startDate).getTime() : -Infinity;
      const end = filters.endDate ? new Date(filters.endDate).getTime() : Infinity;
      filtered = filtered.filter(e => {
        const t = new Date(e.date).getTime();
        return t >= start && t <= end;
      });
    }

    // Filter by status (demo: map status to severity)
    if (filters.status && filters.status !== 'all') {
      const mapStatusToSeverity = { warning: 'low', active: 'medium', resolved: 'high' };
      const sev = mapStatusToSeverity[filters.status];
      if (sev) filtered = filtered.filter(e => e.severity === sev);
    }

    console.log('Filtered events:', filtered);
    setEvents(filtered);
  }, [filters]);

  // Load/save citizen reports from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('citizen_reports');
      if (raw) setReports(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('citizen_reports', JSON.stringify(reports));
    } catch {}
  }, [reports]);

  const startPickLocation = () => {
    setPickMode(true);
    setShowReportModal(true);
  };

  const handleReportSubmit = (report) => {
    setReports(prev => [report, ...prev]);
    setShowReportModal(false);
    setPickLocation(null);
  };

  const getEventColor = (type) => {
    const colors = {
      // Water-related
      flood: '#1E88E5',      // Blue
      tsunami: '#0D47A1',    // Dark Blue
      cyclone: '#0D47A1',    // Dark Blue
      hurricane: '#0D47A1',  // Dark Blue
      typhoon: '#0D47A1',    // Dark Blue
      
      // Earth-related
      earthquake: '#F44336', // Red
      volcano: '#D32F2F',    // Dark Red
      landslide: '#795548',  // Brown
      avalanche: '#5D4037',  // Dark Brown
      
      // Fire-related
      fire: '#FF5722',       // Deep Orange
      wildfire: '#E64A19',   // Dark Orange
      bushfire: '#E64A19',   // Dark Orange
      
      // Weather-related
      storm: '#9C27B0',      // Purple
      tornado: '#7B1FA2',    // Deep Purple
      heatwave: '#FF9800',   // Orange
      drought: '#FFA000',    // Amber
      
      // Default
      default: '#607D8B'     // Blue Grey
    };
    return colors[type] || colors.default;
  };

  return (
    <div className="map-view">
      <MapContainer 
        center={mapCenter} 
        zoom={zoom}
        minZoom={4}
        maxBounds={[[6.0, 68.0], [37.5, 97.5]]}
        maxBoundsViscosity={1.0}
        style={{ height: '100%', width: '100%' }}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          </LayersControl.BaseLayer>
          
          {/* Live weather overlays from OpenWeatherMap */}
          <LayersControl.Overlay checked name="Clouds (Live)">
            <TileLayer
              url={`https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${process.env.REACT_APP_OWM_API_KEY || ''}`}
              opacity={0.6}
              attribution='Clouds &copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
            />
          </LayersControl.Overlay>
          <LayersControl.Overlay name="Wind (Live)">
            <TileLayer
              url={`https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${process.env.REACT_APP_OWM_API_KEY || ''}`}
              opacity={0.6}
              attribution='Wind &copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
            />
          </LayersControl.Overlay>
          <LayersControl.Overlay name="Precipitation (Live)">
            <TileLayer
              url={`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${process.env.REACT_APP_OWM_API_KEY || ''}`}
              opacity={0.55}
              attribution='Precipitation &copy; <a href="https://openweathermap.org/">OpenWeatherMap</a>'
            />
          </LayersControl.Overlay>

          <LayersControl.BaseLayer name="ESRI Satellite">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            />
          </LayersControl.BaseLayer>
        </LayersControl>

      {/* Marker and popup for clicked location weather */}
      {clickPos && (
        <Marker position={clickPos}>
          <Popup>
            <div className="event-popup">
              <h3>Weather at {selectedEvent?.country}</h3>
              {loading && <p>Loading...</p>}
              {!loading && weatherData && (
                <>
                  <p><strong>Temp:</strong> {weatherData.main.temp}°C (feels like {weatherData.main.feels_like}°C)</p>
                  <p><strong>Conditions:</strong> {weatherData.weather[0].main} — {weatherData.weather[0].description}</p>
                  <p><strong>Clouds:</strong> {weatherData.clouds?.all ?? 0}%</p>
                  <p><strong>Humidity:</strong> {weatherData.main.humidity}%</p>
                  <p><strong>Wind:</strong> {weatherData.wind.speed} m/s {weatherData.wind.gust ? `(gusts ${weatherData.wind.gust} m/s)` : ''}</p>
                  {typeof weatherData.visibility === 'number' && (
                    <p><strong>Visibility:</strong> {(weatherData.visibility/1000).toFixed(1)} km</p>
                  )}
                </>
              )}
              {!loading && !weatherData && (
                <p style={{color:'#c0392b'}}>{weatherError || 'No data'} {weatherStatus ? `(status ${weatherStatus})` : ''}</p>
              )}
            </div>
          </Popup>
        </Marker>
      )}

      {events.map((event) => {
        const radius = event.severity === 'high' ? 20000 : event.severity === 'medium' ? 15000 : 10000;
        return (
          <Circle
            key={event.id}
            center={event.location}
            radius={radius}
            color={getEventColor(event.type)}
            fillColor={getEventColor(event.type)}
            fillOpacity={0.8}
            weight={2}
            pathOptions={{ className: 'hazard-circle' }}
            eventHandlers={{
              click: () => {
                setSelectedEvent(event);
                fetchWeatherData(event.location[0], event.location[1]);
              }
            }}
          >
            <Tooltip direction="top" offset={[0, -10]} opacity={0.9} sticky>
              {`${event.type.charAt(0).toUpperCase() + event.type.slice(1)} • ${event.country}`}
            </Tooltip>
            <Popup>
              <div className="event-popup">
                <h3>{event.title}</h3>
                <p><strong>Type:</strong> {event.type.charAt(0).toUpperCase() + event.type.slice(1)}</p>
                <p><strong>Location:</strong> {event.country}</p>
                <p><strong>Date:</strong> {event.date}</p>
                <p><strong>Severity:</strong> <span className={`severity-${event.severity}`}>{event.severity}</span></p>
                <p className="affected-line">This area is affected by <strong>{event.type.charAt(0).toUpperCase() + event.type.slice(1)}</strong>.</p>
              </div>
            </Popup>
          </Circle>
        );
      })}

      {/* Citizen Reports Layer */}
      {reports.map((r) => {
        const color = r.severity === 'high' ? '#ff3b3b' : r.severity === 'medium' ? '#ffa000' : '#00bcd4';
        const rad = r.severity === 'high' ? 17000 : r.severity === 'medium' ? 13000 : 9000;
        return (
          <Circle
            key={r.id}
            center={r.location}
            radius={rad}
            color={color}
            fillColor={color}
            fillOpacity={0.55}
            weight={2}
            pathOptions={{ className: 'report-circle' }}
          >
            <Tooltip direction="top" offset={[0, -10]} opacity={0.95} sticky>
              {`${r.type.replaceAll('_',' ')} • citizen report`}
            </Tooltip>
            <Popup>
              <div className="event-popup">
                <h3>Citizen Report</h3>
                <p><strong>Type:</strong> {r.type.replaceAll('_',' ')}</p>
                <p><strong>Severity:</strong> {r.severity}</p>
                <p><strong>Location:</strong> {r.location[0].toFixed(3)}, {r.location[1].toFixed(3)}</p>
                {r.description && <p><strong>Notes:</strong> {r.description}</p>}
                <p><em>Submitted at {new Date(r.created_at).toLocaleString()}</em></p>
              </div>
            </Popup>
          </Circle>
        );
      })}
      {/* Heatmap overlay based on filtered events and citizen reports */}
      {(events.length + reports.length) > 0 && (
        <HeatmapLayer
          points={[
            ...events.map(e => ({ lat: e.location[0], lng: e.location[1], value: e.severity === 'high' ? 0.9 : e.severity === 'medium' ? 0.6 : 0.3 })),
            ...reports.map(r => ({ lat: r.location[0], lng: r.location[1], value: r.severity === 'high' ? 0.8 : r.severity === 'medium' ? 0.55 : 0.35 }))
          ]}
          radius={35}
          max={1}
        />
      )}
      {/* Map click handler component */}
      <ClickWeatherHandler />
      </MapContainer>

      {/* Clear filter banner to guide user */}
      {Array.isArray(filters?.eventTypes) && filters.eventTypes.length === 1 && (
        <div className="filter-banner">
          Showing <strong>{filters.eventTypes[0].charAt(0).toUpperCase() + filters.eventTypes[0].slice(1)}</strong> areas across India. Click a circle to see details and live weather.
        </div>
      )}

      {/* Floating Report button */}
      <button className="report-btn" onClick={startPickLocation}>+ Report Hazard</button>

      {/* Report Modal */}
      <ReportModal
        open={showReportModal}
        onClose={() => { setShowReportModal(false); setPickMode(false); }}
        onSubmit={handleReportSubmit}
        onPickRequest={() => { setPickMode(true); }}
        location={pickLocation}
      />

      {/* Compact UI: controls removed to declutter. Weather is shown in marker popups. */}
    </div>
  );
};

export default MapView;

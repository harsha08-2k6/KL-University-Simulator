import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Car,
  Clock,
  Compass,
  Crosshair,
  Gamepad2,
  Home,
  Layers,
  List,
  MapPin,
  Navigation,
  Route,
  Search,
  Trophy,
  Utensils,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore.js';
import { useCampusStore } from '../../store/useCampusStore.js';
import CampusScene from '../Scene/CampusScene.jsx';
import MapControls from '../UI/MapControls.jsx';
import LoadingScreen from '../UI/LoadingScreen.jsx';
import {
  NAV_CATEGORIES,
  calculateCampusRoute,
  getCampusDirectory,
  getCategoryMeta,
  gpsToCampusCoords,
} from '../../utils/campusNavigation.js';

function CategoryIcon({ category, size = 15, color }) {
  switch (category) {
    case 'academic':
      return <Building2 size={size} color={color} />;
    case 'library':
      return <BookOpen size={size} color={color} />;
    case 'food':
      return <Utensils size={size} color={color} />;
    case 'sports':
      return <Trophy size={size} color={color} />;
    case 'parking':
      return <Car size={size} color={color} />;
    case 'hostel':
      return <Home size={size} color={color} />;
    default:
      return <MapPin size={size} color={color} />;
  }
}

export default function CampusNavigationView() {
  const enterWelcomeMode = useGameStore((s) => s.enterWelcomeMode);
  const enterGameMode = useGameStore((s) => s.enterGameMode);

  const selectedLocation = useCampusStore((s) => s.selectedLocation);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const recentLocations = useCampusStore((s) => s.recentLocations);
  const activeRoute = useCampusStore((s) => s.activeRoute);
  const setActiveRoute = useCampusStore((s) => s.setActiveRoute);
  const clearActiveRoute = useCampusStore((s) => s.clearActiveRoute);
  const flyTo = useCampusStore((s) => s.flyTo);
  const resetCamera = useCampusStore((s) => s.resetCamera);

  const allLocations = useMemo(() => getCampusDirectory(), []);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [directionsMode, setDirectionsMode] = useState(false);
  const [startLocationId, setStartLocationId] = useState('kl-main-gate');
  const [gpsStatus, setGpsStatus] = useState(null); // { type: 'info' | 'error', text: string }
  const [gpsCoords, setGpsCoords] = useState(null);
  const [routeError, setRouteError] = useState(null);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLocations.filter((loc) => {
      if (activeCategory !== 'all' && loc.category !== activeCategory) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        (loc.shortName && loc.shortName.toLowerCase().includes(q)) ||
        (loc.description && loc.description.toLowerCase().includes(q)) ||
        getCategoryMeta(loc.category).label.toLowerCase().includes(q)
      );
    });
  }, [allLocations, activeCategory, searchQuery]);

  const focusLocationOnMap = (loc) => {
    const [x, z] = loc.position;
    const floors = typeof loc.floors === 'number' ? loc.floors : 1;
    setSelectedLocation(loc);
    flyTo([x + 60, floors * 5 + 45, z + 75], [x, 0, z]);
  };

  const handleSelectLocation = (loc) => {
    setDirectionsMode(false);
    setRouteError(null);
    focusLocationOnMap(loc);
  };

  const handleOpenDirections = (dest) => {
    setSelectedLocation(dest);
    setDirectionsMode(true);
    setRouteError(null);
    setGpsStatus(null);
    // Default start location that differs from destination
    const defaultStart =
      allLocations.find((l) => l.id === 'kl-main-gate' && l.id !== dest.id) ||
      allLocations.find((l) => l.id !== dest.id);
    if (defaultStart && (!startLocationId || startLocationId === dest.id)) {
      setStartLocationId(defaultStart.id);
    }
  };

  const handleCalculateRoute = (customStartPos = null, customStartLabel = null) => {
    if (!selectedLocation) return;
    setRouteError(null);

    let startPos = customStartPos;
    let startLabel = customStartLabel;

    if (!startPos) {
      const startLoc = allLocations.find((l) => l.id === startLocationId);
      if (!startLoc) {
        setRouteError('Please select a starting location.');
        return;
      }
      if (startLoc.id === selectedLocation.id) {
        setRouteError('Starting location and destination cannot be the same.');
        return;
      }
      startPos = startLoc.position;
      startLabel = startLoc.shortName || startLoc.name;
    }

    const result = calculateCampusRoute(startPos, selectedLocation.position);
    if (!result) {
      setRouteError('No connected campus road path was found between these locations.');
      return;
    }

    setActiveRoute({
      startLabel,
      endLabel: selectedLocation.shortName || selectedLocation.name,
      points: result.points,
      distanceMeters: result.distanceMeters,
      walkingMinutes: result.walkingMinutes,
    });

    const midX = (startPos[0] + selectedLocation.position[0]) / 2;
    const midZ = (startPos[1] + selectedLocation.position[1]) / 2;
    const span = Math.hypot(
      startPos[0] - selectedLocation.position[0],
      startPos[1] - selectedLocation.position[1]
    );
    const camHeight = Math.max(140, Math.min(460, span * 1.15));
    flyTo([midX, camHeight, midZ + camHeight * 0.75], [midX, 0, midZ]);
  };

  const handleUseGPS = () => {
    setRouteError(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus({
        type: 'error',
        text: 'GPS is not supported on this device/browser. Please select a starting location manually.',
      });
      return;
    }

    setGpsStatus({ type: 'info', text: 'Requesting GPS location...' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const mapped = gpsToCampusCoords(pos.coords.latitude, pos.coords.longitude);
        if (!mapped.withinBounds) {
          setGpsCoords(null);
          setGpsStatus({
            type: 'error',
            text: 'Your current GPS location is outside KL University campus bounds. Please choose a campus starting point below.',
          });
          return;
        }
        setGpsCoords(mapped.position);
        setGpsStatus({
          type: 'info',
          text: 'GPS location detected on campus. Route calculated from your position.',
        });
        handleCalculateRoute(mapped.position, 'My GPS Location');
      },
      () => {
        setGpsCoords(null);
        setGpsStatus({
          type: 'error',
          text: 'Location permission was denied or unavailable. Please select a starting location manually.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleClearNavigation = () => {
    clearActiveRoute();
    setDirectionsMode(false);
    setRouteError(null);
    setGpsStatus(null);
    setGpsCoords(null);
    resetCamera();
  };

  const selectedMeta = selectedLocation ? getCategoryMeta(selectedLocation.category) : null;

  return (
    <div className="klnav-shell">
      {/* Top Navigation Bar */}
      <header className="klnav-topbar">
        <div className="klnav-topbar-left">
          <button
            type="button"
            className="klnav-icon-btn klnav-mobile-dir-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? 'Hide directory' : 'Show directory'}
          >
            <List size={18} />
            <span>{sidebarOpen ? 'Map' : 'Directory'}</span>
          </button>

          <button
            type="button"
            className="klnav-brand-btn"
            onClick={enterWelcomeMode}
            title="Return to KL NAV Home"
          >
            <img src="./klu-logo.png" alt="KL NAV Logo" className="klnav-topbar-logo" />
            <div className="klnav-topbar-title-wrap">
              <span className="klnav-topbar-title">
                <span className="kl-red">KL</span> NAV
              </span>
              <span className="klnav-topbar-sub">Campus Navigation</span>
            </div>
          </button>
        </div>

        <div className="klnav-topbar-actions">
          <button
            type="button"
            className="klnav-top-btn"
            onClick={enterWelcomeMode}
          >
            <Home size={15} />
            <span>Home</span>
          </button>
          <button
            type="button"
            className="klnav-top-btn klnav-top-btn-game"
            onClick={enterGameMode}
          >
            <Gamepad2 size={15} />
            <span>Campus Game</span>
          </button>
        </div>
      </header>

      {/* Main Two-Panel Layout */}
      <div className="klnav-workspace">
        {/* Left Sidebar: Location Directory / Info / Directions */}
        <aside className={`klnav-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
          {selectedLocation && directionsMode ? (
            /* Directions Panel */
            <div className="klnav-panel-scroll">
              <div className="klnav-panel-header-row">
                <button
                  type="button"
                  className="klnav-back-btn"
                  onClick={() => setDirectionsMode(false)}
                >
                  <ArrowLeft size={15} />
                  <span>Back to Location</span>
                </button>
                <button
                  type="button"
                  className="klnav-clear-btn"
                  onClick={handleClearNavigation}
                >
                  Reset
                </button>
              </div>

              <div className="klnav-dir-card">
                <h2 className="klnav-dir-heading">
                  <Route size={17} color="#0284c7" />
                  <span>Campus Directions</span>
                </h2>

                <div className="klnav-field-group">
                  <label className="klnav-field-label" htmlFor="klnav-start-select">
                    Starting Point
                  </label>
                  <select
                    id="klnav-start-select"
                    className="klnav-select"
                    value={startLocationId}
                    onChange={(e) => {
                      setStartLocationId(e.target.value);
                      setGpsCoords(null);
                      setGpsStatus(null);
                    }}
                  >
                    {allLocations
                      .filter((l) => l.id !== selectedLocation.id)
                      .map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name}
                        </option>
                      ))}
                  </select>

                  <button
                    type="button"
                    className="klnav-gps-btn"
                    onClick={handleUseGPS}
                  >
                    <Crosshair size={14} />
                    <span>Use My Live GPS</span>
                  </button>

                  {gpsStatus && (
                    <div
                      className={`klnav-status-msg ${
                        gpsStatus.type === 'error' ? 'error' : 'info'
                      }`}
                    >
                      {gpsStatus.text}
                    </div>
                  )}
                </div>

                <div className="klnav-field-group">
                  <span className="klnav-field-label">Destination</span>
                  <div className="klnav-dest-pill">
                    <MapPin size={15} color="#dc2626" />
                    <span>{selectedLocation.name}</span>
                  </div>
                </div>

                {routeError && (
                  <div className="klnav-status-msg error">{routeError}</div>
                )}

                <button
                  type="button"
                  className="klnav-primary-btn"
                  onClick={() =>
                    gpsCoords
                      ? handleCalculateRoute(gpsCoords, 'My GPS Location')
                      : handleCalculateRoute()
                  }
                >
                  <Navigation size={15} />
                  <span>Show Route on Map</span>
                </button>
              </div>

              {activeRoute && (
                <div className="klnav-route-summary">
                  <div className="klnav-route-stat">
                    <span className="klnav-route-stat-label">Distance</span>
                    <strong className="klnav-route-stat-val">
                      {activeRoute.distanceMeters >= 1000
                        ? `${(activeRoute.distanceMeters / 1000).toFixed(2)} km`
                        : `${activeRoute.distanceMeters} m`}
                    </strong>
                  </div>
                  <div className="klnav-route-stat">
                    <span className="klnav-route-stat-label">Est. Walk Time</span>
                    <strong className="klnav-route-stat-val">
                      <Clock size={14} style={{ display: 'inline', marginRight: 4 }} />
                      {activeRoute.walkingMinutes} min
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="klnav-secondary-btn"
                    style={{ gridColumn: '1 / -1' }}
                    onClick={handleClearNavigation}
                  >
                    <X size={14} />
                    <span>Cancel Navigation</span>
                  </button>
                </div>
              )}
            </div>
          ) : selectedLocation ? (
            /* Selected Location Info Panel */
            <div className="klnav-panel-scroll">
              <div className="klnav-panel-header-row">
                <button
                  type="button"
                  className="klnav-back-btn"
                  onClick={() => {
                    setSelectedLocation(null);
                    clearActiveRoute();
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>All Locations</span>
                </button>
              </div>

              <div className="klnav-info-card">
                <div
                  className="klnav-cat-badge"
                  style={{
                    color: selectedMeta.color,
                    background: `${selectedMeta.color}14`,
                    borderColor: `${selectedMeta.color}33`,
                  }}
                >
                  <CategoryIcon category={selectedLocation.category} size={13} color={selectedMeta.color} />
                  <span>{selectedMeta.label}</span>
                </div>

                <h2 className="klnav-info-title">{selectedLocation.name}</h2>
                <p className="klnav-info-desc">{selectedLocation.description}</p>

                <div className="klnav-info-meta">
                  {typeof selectedLocation.floors === 'number' && (
                    <div className="klnav-meta-row">
                      <Layers size={14} color="#64748b" />
                      <span>{selectedLocation.floors} {selectedLocation.floors === 1 ? 'Floor' : 'Floors'}</span>
                    </div>
                  )}
                  <div className="klnav-meta-row">
                    <Compass size={14} color="#64748b" />
                    <span>
                      Campus Grid: ({Math.round(selectedLocation.position[0])}m,{' '}
                      {Math.round(selectedLocation.position[1])}m)
                    </span>
                  </div>
                </div>

                <div className="klnav-info-actions">
                  <button
                    type="button"
                    className="klnav-secondary-btn"
                    onClick={() => focusLocationOnMap(selectedLocation)}
                  >
                    <MapPin size={15} />
                    <span>View on Map</span>
                  </button>
                  <button
                    type="button"
                    className="klnav-primary-btn"
                    onClick={() => handleOpenDirections(selectedLocation)}
                  >
                    <Navigation size={15} />
                    <span>Get Directions</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Searchable Location Directory */
            <div className="klnav-directory-container">
              <div className="klnav-search-wrap">
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  className="klnav-search-input"
                  placeholder="Search blocks, libraries, hostels, canteens..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search campus locations"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="klnav-search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Category Filters */}
              <div className="klnav-category-chips" role="tablist" aria-label="Location categories">
                {NAV_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`klnav-chip ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Recently Viewed */}
              {recentLocations.length > 0 && !searchQuery && activeCategory === 'all' && (
                <div className="klnav-recent-wrap">
                  <div className="klnav-section-label">Recently Viewed</div>
                  <div className="klnav-recent-list">
                    {recentLocations.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        className="klnav-recent-pill"
                        onClick={() => handleSelectLocation(loc)}
                      >
                        <Clock size={12} />
                        <span>{loc.shortName || loc.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Scrollable Location List */}
              <div className="klnav-list-scroll">
                <div className="klnav-section-label">
                  {filteredLocations.length} {filteredLocations.length === 1 ? 'Location' : 'Locations'}
                </div>

                {filteredLocations.length === 0 ? (
                  <div className="klnav-empty-state">
                    <p>No campus locations match your search.</p>
                    <button
                      type="button"
                      className="klnav-secondary-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('all');
                      }}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="klnav-location-list">
                    {filteredLocations.map((loc) => {
                      const meta = getCategoryMeta(loc.category);
                      const isSelected = selectedLocation?.id === loc.id;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          className={`klnav-loc-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleSelectLocation(loc)}
                        >
                          <div
                            className="klnav-loc-icon"
                            style={{ background: `${meta.color}16` }}
                          >
                            <CategoryIcon category={loc.category} size={16} color={meta.color} />
                          </div>
                          <div className="klnav-loc-text">
                            <div className="klnav-loc-name">{loc.name}</div>
                            <div className="klnav-loc-sub">{meta.label}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Right Section: Existing 3D Campus Map */}
        <main className="klnav-map-stage">
          <div className="canvas-wrapper">
            <CampusScene />
          </div>

          {/* Map Legend */}
          <div className="klnav-legend" aria-label="Map Legend">
            <span><i style={{ background: '#2563eb' }} /> Academic</span>
            <span><i style={{ background: '#0284c7' }} /> Library</span>
            <span><i style={{ background: '#ea580c' }} /> Food</span>
            <span><i style={{ background: '#7c3aed' }} /> Hostel</span>
            <span><i style={{ background: '#16a34a' }} /> Sports</span>
            {activeRoute && (
              <span><i style={{ background: '#38bdf8' }} /> Route</span>
            )}
          </div>

          <MapControls />
          <LoadingScreen />
        </main>
      </div>
    </div>
  );
}

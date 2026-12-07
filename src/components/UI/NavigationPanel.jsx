import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Navigation } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore.js';
import { BUILDINGS } from '../../data/buildings.js';
import { SPORTS_FACILITIES } from '../../data/facilities.js';
import { MAIN_CANTEEN_CONFIG } from '../Scene/Buildings/MainCanteen.jsx';

const CATEGORY_LABELS = {
  academic: 'Academic Blocks',
  library: 'Libraries',
  hostel: 'Hostels',
  admin: 'Administration',
  facility: 'Campus Facilities',
  sports: 'Sports & Recreation',
};

const CATEGORY_ORDER = ['academic', 'library', 'hostel', 'admin', 'facility', 'sports'];

export default function NavigationPanel() {
  const [isOpen, setIsOpen] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const selectedLocation = useCampusStore((state) => state.selectedLocation);
  const setSelectedLocation = useCampusStore((state) => state.setSelectedLocation);
  const flyTo = useCampusStore((state) => state.flyTo);

  const groupedLocations = useMemo(() => {
    const groups = new Map();

    for (const building of BUILDINGS) {
      const cat = building.category || 'facility';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(building);
    }

    if (!BUILDINGS.some((b) => b.id === 'kl-main-canteen')) {
      if (!groups.has('facility')) groups.set('facility', []);
      groups.get('facility').push({
        ...MAIN_CANTEEN_CONFIG,
        position: [MAIN_CANTEEN_CONFIG.position[0], MAIN_CANTEEN_CONFIG.position[2]],
      });
    }

    if (SPORTS_FACILITIES.length > 0) {
      groups.set('sports', SPORTS_FACILITIES);
    }

    const ordered = [];
    for (const key of CATEGORY_ORDER) {
      if (groups.has(key)) {
        ordered.push({
          key,
          label: CATEGORY_LABELS[key] || key,
          items: groups.get(key),
        });
        groups.delete(key);
      }
    }
    for (const [key, items] of groups.entries()) {
      ordered.push({
        key,
        label: CATEGORY_LABELS[key] || key,
        items,
      });
    }

    return ordered;
  }, []);

  const handleSelectItem = (item) => {
    const [x, z] = item.position;
    const floors = typeof item.floors === 'number' ? item.floors : 1;
    setSelectedLocation(item);
    flyTo([x + 60, floors * 5 + 45, z + 75], [x, 0, z]);
  };

  const toggleGroup = (key) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <aside
      style={{
        position: 'fixed',
        top: '68px',
        left: '16px',
        zIndex: 20,
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        pointerEvents: 'none',
      }}
    >
      {isOpen ? (
        <div
          className="hud-glass"
          style={{
            pointerEvents: 'auto',
            width: '256px',
            maxHeight: 'calc(100vh - 100px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Panel Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Navigation size={14} color="#38bdf8" />
              <span style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }}>
                Campus Directory
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Collapse directory"
              aria-label="Collapse campus directory"
              className="hud-button"
              style={{ padding: '4px 6px' }}
            >
              <ChevronLeft size={14} />
            </button>
          </div>

          {/* Scrollable List */}
          <div
            style={{
              overflowY: 'auto',
              padding: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {groupedLocations.map((group) => {
              const isCollapsed = !!collapsedGroups[group.key];
              return (
                <div key={group.key}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'transparent',
                      border: 'none',
                      padding: '4px 6px',
                      color: '#94a3b8',
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    <span>
                      {group.label} ({group.items.length})
                    </span>
                    <span>{isCollapsed ? '+' : '−'}</span>
                  </button>

                  {!isCollapsed && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '3px',
                        marginTop: '3px',
                      }}
                    >
                      {group.items.map((item) => {
                        const isSelected = selectedLocation?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectItem(item)}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '7px',
                              padding: '6px 8px',
                              borderRadius: '7px',
                              border: isSelected
                                ? '1px solid rgba(56, 189, 248, 0.7)'
                                : '1px solid transparent',
                              background: isSelected
                                ? 'rgba(56, 189, 248, 0.16)'
                                : 'rgba(30, 41, 59, 0.42)',
                              color: isSelected ? '#e0f2fe' : '#e2e8f0',
                              fontSize: '12px',
                              textAlign: 'left',
                              cursor: 'pointer',
                              transition: 'background 0.15s ease, border-color 0.15s ease',
                            }}
                          >
                            <MapPin
                              size={12}
                              color={isSelected ? '#38bdf8' : '#64748b'}
                              style={{ flexShrink: 0 }}
                            />
                            <span
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                flex: 1,
                              }}
                              title={item.name}
                            >
                              {item.shortName || item.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="hud-glass hud-button"
          onClick={() => setIsOpen(true)}
          title="Open campus directory"
          style={{
            pointerEvents: 'auto',
            padding: '8px 12px',
            borderRadius: '10px',
          }}
        >
          <Navigation size={14} color="#38bdf8" />
          <span>Locations</span>
          <ChevronRight size={14} />
        </button>
      )}
    </aside>
  );
}

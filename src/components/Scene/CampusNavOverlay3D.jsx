import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html, Line } from '@react-three/drei';
import { useCampusStore } from '../../store/useCampusStore.js';
import { getCampusDirectory, getCategoryMeta } from '../../utils/campusNavigation.js';

const PIN_STEM_GEO = new THREE.CylinderGeometry(0.35, 0.35, 5, 8);
const PIN_HEAD_GEO = new THREE.SphereGeometry(2.6, 12, 12);
const PIN_STEM_MAT_CACHE = new Map();
const PIN_HEAD_MAT_CACHE = new Map();

function getStemMaterial(color) {
  if (!PIN_STEM_MAT_CACHE.has(color)) {
    PIN_STEM_MAT_CACHE.set(
      color,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
    );
  }
  return PIN_STEM_MAT_CACHE.get(color);
}

function getHeadMaterial(color, isSelected) {
  const key = `${color}_${isSelected ? 1 : 0}`;
  if (!PIN_HEAD_MAT_CACHE.has(key)) {
    PIN_HEAD_MAT_CACHE.set(
      key,
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: isSelected ? 0.65 : 0.3,
        roughness: 0.3,
      })
    );
  }
  return PIN_HEAD_MAT_CACHE.get(key);
}

function LocationPin3D({ item, isSelected, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const meta = getCategoryMeta(item.category);
  const baseY = typeof item.floors === 'number' ? item.floors * 3.6 + 6 : 8;
  const color = isSelected ? '#f59e0b' : meta.color;
  const stemMat = getStemMaterial(color);
  const headMat = getHeadMaterial(color, isSelected);

  return (
    <group position={[item.position[0], baseY, item.position[1]]}>
      {/* Vertical stem */}
      <mesh position={[0, -2.5, 0]} geometry={PIN_STEM_GEO} material={stemMat} />

      {/* Clickable Pin Head */}
      <mesh
        geometry={PIN_HEAD_GEO}
        material={headMat}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(item);
        }}
        scale={isSelected ? 1.45 : hovered ? 1.25 : 1}
      />

      {/* Label on hover or selection */}
      {(hovered || isSelected) && (
        <Html position={[0, 5, 0]} center distanceFactor={280} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: isSelected ? '#0f172a' : 'rgba(15, 23, 42, 0.92)',
              color: '#f8fafc',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              border: `1px solid ${isSelected ? '#f59e0b' : 'rgba(56, 189, 248, 0.5)'}`,
              boxShadow: '0 6px 16px rgba(15, 23, 42, 0.35)',
            }}
          >
            {item.shortName || item.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function CampusNavOverlay3D() {
  const selectedLocation = useCampusStore((s) => s.selectedLocation);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);
  const activeRoute = useCampusStore((s) => s.activeRoute);

  const locations = useMemo(() => getCampusDirectory(), []);

  const handleSelect = (item) => {
    const [x, z] = item.position;
    const floors = typeof item.floors === 'number' ? item.floors : 1;
    setSelectedLocation(item);
    flyTo([x + 60, floors * 5 + 45, z + 75], [x, 0, z]);
  };

  const routePoints3D = useMemo(() => {
    if (!activeRoute || !Array.isArray(activeRoute.points) || activeRoute.points.length < 2) {
      return null;
    }
    return activeRoute.points.map(([x, z]) => [x, 1.1, z]);
  }, [activeRoute]);

  return (
    <group name="kl-nav-overlay">
      {locations.map((item) => (
        <LocationPin3D
          key={item.id}
          item={item}
          isSelected={selectedLocation?.id === item.id}
          onSelect={handleSelect}
        />
      ))}

      {routePoints3D && (
        <group>
          <Line
            points={routePoints3D}
            color="#0284c7"
            lineWidth={5}
            transparent
            opacity={0.95}
          />
          <Line
            points={routePoints3D.map(([x, y, z]) => [x, y + 0.15, z])}
            color="#38bdf8"
            lineWidth={2.5}
            dashed
            dashSize={4}
            gapSize={2}
          />

          {/* Start Beacon */}
          <group position={[routePoints3D[0][0], 4, routePoints3D[0][2]]}>
            <mesh>
              <coneGeometry args={[2.6, 5.5, 16]} />
              <meshStandardMaterial color="#16a34a" emissive="#16a34a" emissiveIntensity={0.45} />
            </mesh>
            <Html position={[0, 5.5, 0]} center distanceFactor={280} style={{ pointerEvents: 'none' }}>
              <div
                style={{
                  background: '#166534',
                  color: '#ffffff',
                  padding: '3px 8px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  border: '1px solid #86efac',
                }}
              >
                Start: {activeRoute.startLabel}
              </div>
            </Html>
          </group>

          {/* Destination Beacon */}
          <group
            position={[
              routePoints3D[routePoints3D.length - 1][0],
              4,
              routePoints3D[routePoints3D.length - 1][2],
            ]}
          >
            <mesh>
              <coneGeometry args={[2.8, 6, 16]} />
              <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.5} />
            </mesh>
            <Html position={[0, 6, 0]} center distanceFactor={280} style={{ pointerEvents: 'none' }}>
              <div
                style={{
                  background: '#991b1b',
                  color: '#ffffff',
                  padding: '3px 8px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  border: '1px solid #fca5a5',
                }}
              >
                Destination: {activeRoute.endLabel}
              </div>
            </Html>
          </group>
        </group>
      )}
    </group>
  );
}

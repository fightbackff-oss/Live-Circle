import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { User } from '../types';
import { Avatar } from './Avatar';

// Fix for default Leaflet icon not found in React
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapViewProps {
  currentUser: User;
  friends: User[];
  onFriendClick: (friend: User) => void;
  isDarkMode: boolean;
}

// Component to handle map centering with smoother animation
const MapController: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    // panTo is smoother for continuous tracking than flyTo
    map.panTo(center, {
        animate: true,
        duration: 1.0 // Slightly faster pan for better responsiveness
    });
  }, [center, map]);
  return null;
};

// Custom div icon for avatars on map
const createAvatarIcon = (url: string) => {
  return L.divIcon({
    className: 'custom-avatar-icon',
    html: `<div class="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-slate-800">
             <img src="${url}" class="w-full h-full object-cover" />
           </div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

// Interpolation helper
const interpolatePosition = (start: L.LatLng, end: L.LatLng, t: number): [number, number] => {
  return [
    start.lat + (end.lat - start.lat) * t,
    start.lng + (end.lng - start.lng) * t
  ];
};

interface AnimatedMarkerProps {
    position: [number, number];
    icon: L.DivIcon;
    children?: React.ReactNode;
    eventHandlers?: L.LeafletEventHandlerFnMap;
}

const AnimatedMarker: React.FC<AnimatedMarkerProps> = ({ position, icon, children, eventHandlers }) => {
    const markerRef = useRef<L.Marker | null>(null);
    const requestRef = useRef<number | null>(null);
    const startTimeRef = useRef<number | null>(null);
    const startLatLngRef = useRef<L.LatLng | null>(null);
    const targetLatLngRef = useRef<L.LatLng | null>(null);
    
    // Use initial position for the initial render so Leaflet doesn't re-render the marker component
    // We will control position updates manually via setLatLng
    const initialPosition = useRef(position);

    useEffect(() => {
        const target = L.latLng(position[0], position[1]);
        
        if (!markerRef.current) return;

        const current = markerRef.current.getLatLng();
        
        // Prevent animation if the distance is negligible (stops micro-vibration)
        if (current.distanceTo(target) < 2) {
            return; 
        }

        startLatLngRef.current = current;
        targetLatLngRef.current = target;
        startTimeRef.current = null;

        const animate = (time: number) => {
            if (!startTimeRef.current) startTimeRef.current = time;
            const duration = 1500; // 1.5s animation duration for smooth sliding
            const elapsed = time - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out function for smoother arrival
            const easeProgress = 1 - Math.pow(1 - progress, 3);

            if (startLatLngRef.current && targetLatLngRef.current && markerRef.current) {
                const newPos = interpolatePosition(startLatLngRef.current, targetLatLngRef.current, easeProgress);
                markerRef.current.setLatLng(newPos);
            }

            if (progress < 1) {
                requestRef.current = requestAnimationFrame(animate);
            }
        };

        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        requestRef.current = requestAnimationFrame(animate);

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [position[0], position[1]]);

    return (
        <Marker 
            ref={markerRef}
            position={initialPosition.current} 
            icon={icon}
            eventHandlers={eventHandlers}
        >
            {children}
        </Marker>
    );
};

export const MapView: React.FC<MapViewProps> = ({ currentUser, friends, onFriendClick, isDarkMode }) => {
  // Center map on user
  const center: [number, number] = currentUser.location 
    ? [currentUser.location.lat, currentUser.location.lng] 
    : [40.7128, -74.0060];

  // Tile URL switching based on theme
  const tileUrl = isDarkMode 
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer 
        center={center} 
        zoom={15} 
        scrollWheelZoom={true} 
        zoomControl={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={tileUrl}
        />
        
        <MapController center={center} />

        {/* Current User Marker */}
        {currentUser.location && (
          <AnimatedMarker 
            position={[currentUser.location.lat, currentUser.location.lng]}
            icon={createAvatarIcon(currentUser.avatarUrl)}
          >
            <Popup className="custom-popup">
              <div className="text-slate-900 font-bold">You</div>
            </Popup>
          </AnimatedMarker>
        )}

        {/* Friends Markers */}
        {friends.map(friend => (
          friend.location && friend.isSharing && (
            <AnimatedMarker
              key={friend.id}
              position={[friend.location.lat, friend.location.lng]}
              icon={createAvatarIcon(friend.avatarUrl)}
              eventHandlers={{
                click: () => onFriendClick(friend),
              }}
            />
          )
        ))}
      </MapContainer>
    </div>
  );
};
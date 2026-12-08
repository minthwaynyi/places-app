import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Marker as LeafletMarker } from 'leaflet';
import { Button } from 'react-bootstrap';
import {
  MapContainer,
  TileLayer,
 
  Popup,
  useMap,
  Marker,
  ZoomControl,
} from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet/dist/leaflet.css';
import type { Place, User } from './types';
import { MapController } from './components/MapController';
import { FloatingHeader } from './components/FloatingHeader';
import { AuthModal } from './components/AuthModal';
import { PlacesSidebar } from './components/PlacesSidebar';
import { AddPlaceModal } from './components/AddPlaceModal';

const STORAGE_KEY = 'places_app_user';



const makeIcon = (selected: boolean) => //
  L.divIcon({
    className: '',
    html: `<div class="place-dot${selected ? ' selected' : ''}"></div>`,
    iconSize: selected ? [28, 28] : [16, 16],
    iconAnchor: selected ? [14, 14] : [8, 8],
    popupAnchor: [0, selected ? -14 : -8],
  }); //

const FlyTo = ({ place }: { place?: Place }) => {
  const map = useMap();
  const lat = place?.Latitude;
  const lng = place?.Longitude;
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) map.flyTo([lat, lng]);
  }, [lat, lng, map]);
  return null;
};

const App = () => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [nameFilter, setNameFilter] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const markerRefs = useRef<Record<number, LeafletMarker | null>>({});
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });
  const clusterRef = useRef<any>(null);


  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [flyToCoords, setFlyToCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [showSidebar, setShowSidebar] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isPickingLocation, setIsPickingLocation] = useState(false);

  const handlePlaceAdded = (newPlace: Place) => {
    setPlaces((prev) => [...prev, newPlace]);
    setSelectedCoords(null);
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [placesRes, usersRes] = await Promise.all([
          fetch(import.meta.env.VITE_SERVER_URL + '/api/places'),
          fetch(import.meta.env.VITE_SERVER_URL + '/api/users'),
        ]);
        if (!placesRes.ok || !usersRes.ok) {
          throw new Error('Failed to fetch initial data');
        }
        setPlaces(await placesRes.json());
        setUsers(await usersRes.json());
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    };
    fetchInitialData();
  }, []);

  const handleAuthSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedCoords(null);
    setShowAddModal(false);
    setIsPickingLocation(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleSelect = (id: number) => {
    setSelectedId(id);
    if (editingId !== id) setEditingId(null);
    const marker = markerRefs.current[id];
    if (marker && clusterRef.current) { //
      clusterRef.current.zoomToShowLayer(marker, () => marker.openPopup());//
    }
  };

  const handlePlaceSaved = (id: number, name: string) => {
    setPlaces((prev) => prev.map((p) => (p.ID === id ? { ...p, Name: name } : p)));
    setEditingId(null);
  };

  const handlePlaceDeleted = (id: number) => {
    setPlaces((prev) => prev.filter((p) => p.ID !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const filteredPlaces = places.filter((p) => {
    const matchesName = p.Name.toLowerCase().includes(nameFilter.trim().toLowerCase());
    const matchesOwner =
      selectedUserIds.length === 0 || selectedUserIds.includes(p.UserID);
    return matchesName && matchesOwner;
  });
  
  const handleResetFilters = () => {
    setNameFilter('');
    setSelectedUserIds([]);
  };

  return (
    <div className="position-relative vh-100 vw-100 overflow-hidden">
      <FloatingHeader
        user={user}
        isSidebarOpen={showSidebar}
        onOpenSidebar={() => setShowSidebar((prev) => !prev)}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={handleLogout}
      />

      {isPickingLocation && (
        <div
          className="position-fixed bottom-0 start-50 translate-middle-x mb-4 px-4 py-2 bg-body border rounded-pill shadow d-flex align-items-center gap-3"
          style={{ zIndex: 1030 }}
        >
          <span className="small fw-semibold">
            <i className="bi bi-cursor-fill text-primary me-2" />
            Click anywhere on the map to set coordinates
          </span>
          <Button
            size="sm"
            variant="outline-secondary"
            className="rounded-pill"
            onClick={() => {
              setIsPickingLocation(false);
              setShowAddModal(true);
            }}
          >
            Cancel
          </Button>
        </div>
      )}

      <AuthModal
        show={showAuthModal}
        onHide={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <PlacesSidebar
        show={showSidebar}
        onHide={() => setShowSidebar(false)}
        places={filteredPlaces}
        totalPlacesCount={places.length}
        users={users}
        nameFilter={nameFilter}
        selectedUserIds={selectedUserIds}
        onNameFilterChange={setNameFilter}
        onSelectedUserIdsChange={setSelectedUserIds}
        onResetFilters={handleResetFilters}
        user={user}
        selectedId={selectedId}
        editingId={editingId}
        onSelect={handleSelect}
        onStartEdit={(id) => setEditingId(id)}
        onCancelEdit={() => setEditingId(null)}
        onPlaceSaved={handlePlaceSaved}
        onPlaceDeleted={handlePlaceDeleted}
        onOpenAddModal={() => setShowAddModal(true)}
        onOpenAuthModal={() => setShowAuthModal(true)}
      />

      {user && user.Token && (
        <AddPlaceModal
          show={showAddModal}
          onHide={() => {
            setShowAddModal(false);
            setSelectedCoords(null);
          }}
          user={user}
          selectedCoords={selectedCoords}
          onCoordsChange={setSelectedCoords}
          onPlaceAdded={handlePlaceAdded}
          onLocationFound={(coords) => {
            setSelectedCoords(coords);
            setFlyToCoords(coords);
          }}
          onStartMapPick={() => {
            setShowAddModal(false);
            setShowSidebar(false);
            setIsPickingLocation(true);
          }}
        />
      )}

      <MapContainer
        className="h-100 w-100"
        center={[62.59, 29.77]}
        zoom={13}
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        <MapController
          onMapClick={(coords) => {
            if (user && user.Token) {
              setSelectedCoords(coords);
              setIsPickingLocation(false);
              setShowAddModal(true);
            }
          }}
          flyToCoords={flyToCoords}
        />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyTo place={places.find((p) => p.ID === selectedId)} />
          
        <MarkerClusterGroup ref={clusterRef} chunkedLoading maxClusterRadius={40} disableClusteringAtZoom={16} spiderfyOnMaxZoom={false}>
          {filteredPlaces.map((p) => (
            <Marker
              key={p.ID}
              position={[p.Latitude, p.Longitude]}
              icon={makeIcon(p.ID === selectedId)}
              ref={(el) => {
                markerRefs.current[p.ID] = el;
              }}
              eventHandlers={{
                click: () => handleSelect(p.ID),
                popupclose: () => setSelectedId((cur) => (cur === p.ID ? null : cur)),
              }}
            >
              <Popup>{p.Name}</Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>

        {selectedCoords && (
          <Marker position={[selectedCoords.lat, selectedCoords.lng]}>
            <Popup>
              New place ({selectedCoords.lat.toFixed(4)}, {selectedCoords.lng.toFixed(4)})
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default App;
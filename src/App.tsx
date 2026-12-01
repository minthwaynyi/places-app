import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Marker as LeafletMarker } from 'leaflet';
import { MapContainer, TileLayer, Popup, useMap, Marker} from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet/dist/leaflet.css';
import type { Place, User } from './types';
import { LoginForm } from './components/LoginForm';
import { SignupForm } from './components/SignupForm';
import { AddPlaceForm } from './components/AddPlaceForm';
import { MapController } from './components/MapController';
import { EditPlaceForm } from './components/EditPlaceForm';
import { DeletePlaceButton } from './components/DeletePlaceButton';
import { ThemeToggle } from './components/ThemeToggle';

const STORAGE_KEY = 'places_app_user';



const makeIcon = (selected: boolean) =>
  L.divIcon({
    className: '',
    html: `<div class="place-dot${selected ? ' selected' : ''}"></div>`,
    iconSize: selected ? [28, 28] : [16, 16],
    iconAnchor: selected ? [14, 14] : [8, 8],
    popupAnchor: [0, selected ? -14 : -8],
  });

const FlyTo = ({ place }: { place?: Place }) => {
  const map = useMap();
  const lat = place?.Latitude;
  const lng = place?.Longitude;
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) map.flyTo([lat, lng], 14);
  }, [lat, lng, map]);
  return null;
};

const App = () => {
  const [places, setPlaces] = useState<Place[]>([]);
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

  const handlePlaceAdded = (newPlace: Place) => {
    setPlaces((prev) => [...prev, newPlace]);
    setSelectedCoords(null);
  };

  useEffect(() => {
    const getAllPlaces = async () => {
      try {
        const res = await fetch(import.meta.env.VITE_SERVER_URL + '/api/places');
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        setPlaces(await res.json());
      } catch (err) {
        console.error('Failed to load places:', err);
      }
    };
    getAllPlaces();
  }, []);

  const handleAuthSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedCoords(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleSelect = (id: number) => {
    setSelectedId(id);
    if (editingId !== id) setEditingId(null);
    const marker = markerRefs.current[id];
    if (marker && clusterRef.current) {
      clusterRef.current.zoomToShowLayer(marker, () => marker.openPopup());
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

  return (
    
    <>
    <div style={{ textAlign: 'right' }}>
      <ThemeToggle />
    </div>
      {user ? (
        <div>
          <p>
            Logged in as <strong>{user.Name}</strong> (ID: {user.ID}){' '}
            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
          </p>
        </div>
      ) : (
        <div>
          <LoginForm onLogin={handleAuthSuccess} />
          <SignupForm onSignup={handleAuthSuccess} />
        </div>
      )}

      <hr />

      {user && user.Token && (
        <AddPlaceForm
          user={user}
          selectedCoords={selectedCoords}
          onCoordsChange={setSelectedCoords}
          onPlaceAdded={handlePlaceAdded}
          onLocationFound={(coords) => {
            setSelectedCoords(coords);
            setFlyToCoords(coords);
          }}
        />
      )}

      <ul>
        {places.map((p) => (
          <li
              key={p.ID}
              className={user && p.UserID === user.ID ? 'owned' : undefined}
              onClick={() => handleSelect(p.ID)}
              style={{
                cursor: 'pointer',
                background: p.ID === selectedId ? 'var(--selected-bg)' : undefined,
                padding: '4px 8px',
                ...(p.ID === selectedId && { borderLeftColor: 'var(--accent)' }),
              }}
            >
            {user && editingId === p.ID ? (
              <EditPlaceForm
                place={p}
                user={user}
                onSaved={handlePlaceSaved}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                {p.Name} ({p.Latitude.toFixed(4)}, {p.Longitude.toFixed(4)})
                {user && p.UserID === user.ID && p.ID === selectedId && (
                  <>
                    {' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(p.ID);
                      }}
                    >
                      Edit
                    </button>
                    <DeletePlaceButton
                      placeId={p.ID}
                      user={user}
                      onDeleted={handlePlaceDeleted}
                    />
                  </>
                )}
              </>
            )}
          </li>
        ))}
      </ul>

      <MapContainer
        style={{ height: '400px' }}
        center={[62.59, 29.77]}
        zoom={13}
      >
        <MapController
          onMapClick={(coords) => {
            if (user && user.Token) setSelectedCoords(coords);
          }}
          flyToCoords={flyToCoords}
        />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyTo place={places.find((p) => p.ID === selectedId)} />
          
      <MarkerClusterGroup ref={clusterRef} chunkedLoading maxClusterRadius={40} disableClusteringAtZoom={16}>
        {places.map((p) => (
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
            <Popup>New place ({selectedCoords.lat.toFixed(4)}, {selectedCoords.lng.toFixed(4)})</Popup>
          </Marker>
        )}
      </MapContainer>
    </>
  );
};

export default App;

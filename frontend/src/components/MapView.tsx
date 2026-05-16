import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in Leaflet + React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface Position {
  id: number;
  latitude: number;
  longitude: number;
  device_imei: string;
}

interface MapProps {
  positions: Position[];
}

const MapView: React.FC<MapProps> = ({ positions }) => {
  const center: [number, number] = positions.length > 0
    ? [positions[0].latitude, positions[0].longitude]
    : [48.8566, 2.3522]; // Paris

  return (
    <MapContainer center={center} zoom={13} style={{ height: '500px', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {positions.map((pos) => (
        <Marker key={pos.id} position={[pos.latitude, pos.longitude]}>
          <Popup>
            Device: {pos.device_imei}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapView;

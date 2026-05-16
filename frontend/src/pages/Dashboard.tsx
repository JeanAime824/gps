import React, { useEffect, useState } from 'react';
import api from '../services/api';
import MapView from '../components/MapView';

interface Device {
  imei: string;
  name: string;
}

interface Position {
  id: number;
  latitude: number;
  longitude: number;
  device_imei: string;
  speed: number;
  timestamp: string;
}

const Dashboard: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [positions, setPositions] = useState<Position[]>([]);
  const [stats, setStats] = useState({ distance: 0, avgSpeed: 0, stopTime: 0 });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const response = await api.get('/devices');
        setDevices(response.data);
        if (response.data.length > 0) setSelectedDevice(response.data[0].imei);
      } catch (e) {}
    };
    fetchDevices();
  }, []);

  useEffect(() => {
    if (selectedDevice) {
      const fetchPositions = async () => {
        try {
          const params = (startDate && endDate) ? { start: startDate, end: endDate } : {};
          const response = await api.get(`/positions/${selectedDevice}`, { params });
          setPositions(response.data);
          calculateStats(response.data);
        } catch (e) {}
      };
      fetchPositions();
    }
  }, [selectedDevice, startDate, endDate]);

  const calculateStats = (data: Position[]) => {
    if (data.length < 2) return;
    let totalDist = 0;
    let totalSpeed = 0;
    let stopTime = 0;

    for (let i = 0; i < data.length - 1; i++) {
        totalDist += getDistance(data[i].latitude, data[i].longitude, data[i+1].latitude, data[i+1].longitude);
        totalSpeed += data[i].speed;

        if (data[i].speed < 1) { // speed < 1km/h considered stopped
            const diff = new Date(data[i].timestamp).getTime() - new Date(data[i+1].timestamp).getTime();
            stopTime += Math.abs(diff);
        }
    }
    setStats({
      distance: totalDist / 1000, // km
      avgSpeed: totalSpeed / data.length,
      stopTime: stopTime / (1000 * 60) // minutes
    });
  };

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  return (
    <div className="dashboard">
      <h1>Dashboard GPS</h1>
      <div className="controls">
        <select value={selectedDevice} onChange={(e) => setSelectedDevice(e.target.value)}>
          {devices.map(d => <option key={d.imei} value={d.imei}>{d.name} ({d.imei})</option>)}
        </select>
        <input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>
      <div className="stats">
        <p>Distance: {stats.distance.toFixed(2)} km</p>
        <p>Vitesse moyenne: {stats.avgSpeed.toFixed(2)} km/h</p>
        <p>Temps d'arrêt: {stats.stopTime.toFixed(0)} min</p>
        <p>État: {positions.length > 0 && positions[0].speed > 1 ? 'En mouvement' : 'Arrêté'}</p>
      </div>
      <MapView positions={positions} />
      <div className="device-list">
        <h3>Historique des positions</h3>
        <ul>
          {positions.slice(0, 10).map(p => (
            <li key={p.id}>{new Date(p.timestamp).toLocaleString()} - {p.latitude}, {p.longitude} ({p.speed} km/h)</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;

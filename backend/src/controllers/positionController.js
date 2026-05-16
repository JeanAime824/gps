const db = require('../config/db');

exports.addPosition = async (req, res) => {
  const { imei, latitude, longitude, speed, timestamp } = req.body;
  try {
    // Check if device exists, if not create it (simplified for app auto-registration)
    const deviceCheck = await db.query('SELECT * FROM devices WHERE imei = $1', [imei]);
    if (deviceCheck.rows.length === 0) {
      await db.query('INSERT INTO devices (imei, name) VALUES ($1, $2)', [imei, 'Auto Registered']);
    }

    const result = await db.query(
      'INSERT INTO positions (device_imei, latitude, longitude, speed, timestamp) VALUES ($1, $2, $3, $4, to_timestamp($5 / 1000.0)) RETURNING *',
      [imei, latitude, longitude, speed, timestamp]
    );

    // Geofencing check logic could go here
    checkGeofence(imei, latitude, longitude);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getPositions = async (req, res) => {
  const { imei } = req.params;
  const { start, end } = req.query;
  try {
    let query = 'SELECT * FROM positions WHERE device_imei = $1';
    let params = [imei];
    if (start && end) {
      query += ' AND timestamp BETWEEN $2 AND $3';
      params.push(start, end);
    }
    query += ' ORDER BY timestamp DESC';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Helper function for geofencing
async function checkGeofence(imei, lat, lng) {
  try {
    const device = await db.query('SELECT owner_id FROM devices WHERE imei = $1', [imei]);
    if (device.rows.length === 0 || !device.rows[0].owner_id) return;

    const ownerId = device.rows[0].owner_id;
    const zones = await db.query('SELECT * FROM zones WHERE owner_id = $1', [ownerId]);

    for (const zone of zones.rows) {
      const distance = getDistance(lat, lng, zone.center_lat, zone.center_lng);
      if (distance > zone.radius) {
        await sendNotification(ownerId, imei, zone.name);
      }
    }
  } catch (err) {
    console.error('Geofence check error:', err);
  }
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Radius of the earth in meters
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

async function sendNotification(ownerId, imei, zoneName) {
  const user = await db.query('SELECT username FROM users WHERE id = $1', [ownerId]);
  console.log(`[NOTIFICATION] To: ${user.rows[0].username} - L'appareil ${imei} est sorti de la zone ${zoneName}`);
  // Mocking email service
}

const db = require('../config/db');

exports.getDevices = async (req, res) => {
  try {
    let query = 'SELECT * FROM devices';
    let params = [];
    if (req.user.role !== 'admin') {
      query += ' WHERE owner_id = $1';
      params = [req.user.id];
    }
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.registerDevice = async (req, res) => {
  const { imei, name } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO devices (imei, name, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [imei, name, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

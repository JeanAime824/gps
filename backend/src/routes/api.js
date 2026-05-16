const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const deviceController = require('../controllers/deviceController');
const positionController = require('../controllers/positionController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Auth
router.post('/register', authController.register);
router.post('/login', authController.login);

// Devices
router.get('/devices', authMiddleware, deviceController.getDevices);
router.post('/devices', authMiddleware, deviceController.registerDevice);

// Positions
router.post('/positions', positionController.addPosition); // App sends data without auth or with API key
router.get('/positions/:imei', authMiddleware, positionController.getPositions);

module.exports = router;

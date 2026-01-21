const router = require('express').Router();
const telemetryController = require('../controllers/telemetryController');
const auth = require('../middleware/auth'); // This is an object, not a function!

// This line was causing the crash
router.get('/device/:device_id', auth.verifyToken, telemetryController.getDeviceTelemetry);

module.exports = router;

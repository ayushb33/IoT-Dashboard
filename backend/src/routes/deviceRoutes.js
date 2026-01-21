const express = require('express');
const deviceController = require('../controllers/deviceController');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyToken, deviceController.getDevices);
router.get('/:id', verifyToken, deviceController.getDeviceById);
router.post('/', verifyToken, deviceController.createDevice);
router.put('/:id', verifyToken, deviceController.updateDevice);
router.delete('/:id', verifyToken, deviceController.deleteDevice);
router.get('/:id/stats', verifyToken, deviceController.getDeviceStats);

module.exports = router;

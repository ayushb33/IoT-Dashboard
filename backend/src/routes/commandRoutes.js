const router = require('express').Router();
const commandController = require('../controllers/commandController');
const { verifyToken } = require('../middleware/auth');


router.post('/send', commandController.sendCommand);

module.exports = router;

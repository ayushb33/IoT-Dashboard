const router = require('express').Router();
const authController = require('../controllers/authController');

// Line 7: Ensure these match the 'exports.NAME' in your controller exactly
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);

module.exports = router;

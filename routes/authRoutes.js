const express = require('express');
const router = express.Router();
const { register, verify, forgotPassword, resetPassword } = require('../controllers/authController');
const { validateRegister, validateEmail } = require('../middlewares/validate');

router.post('/register', validateRegister, register);
router.get('/verify', verify);
router.post('/forgot-password', validateEmail, forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
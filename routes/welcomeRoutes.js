const express = require('express');
const router = express.Router();
const { welcome } = require('../controllers/welcomeController');

router.post('/welcome', welcome);

module.exports = router;
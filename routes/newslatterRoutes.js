const express = require('express');
const router = express.Router();
const { sendNewsletter } = require('../controllers/newsletterController');

router.post('/newsletter', sendNewsletter);

module.exports = router;
const express = require('express');
const router = express.Router();
const { contact } = require('../controllers/contactController');
const upload = require('../middlewares/multer');

router.post('/contact', upload.single('file'), contact);

module.exports = router;

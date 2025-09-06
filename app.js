require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const app = express();

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended:true }));

// Routes
const authRoutes = require('./routes/authRoutes');
const contactRoutes = require('./routes/contactRoutes');
const welcomeRoutes = require('./routes/welcomeRoutes');
const newsletterRoutes = require('./routes/newsletterRoutes');

app.use('/api/auth', authRoutes);
app.use('/api', contactRoutes);
app.use('/api', welcomeRoutes);
app.use('/api', newsletterRoutes);

app.listen(process.env.PORT || 3000, ()=> console.log(`Server running on port ${process.env.PORT}`));
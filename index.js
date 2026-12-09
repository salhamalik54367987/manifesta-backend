// File: manifesta-backend/index.js

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const manifestationRoutes = require('./routes/manifestations');
const visionboardRoutes = require('./routes/visionboard');
const noteRoutes = require('./routes/notes');
const gratitudeRoutes = require('./routes/gratitude');
const affirmationRoutes = require('./routes/affirmations');

const app = express();

app.use(cors());
// Gallery ki photo base64 mein aati hai, isliye limit 10 MB rakhi hai
app.use(express.json({ limit: '10mb' }));

app.get('/', (req, res) => {
  res.json({ message: 'Manifesta backend is running' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/manifestations', manifestationRoutes);
app.use('/api/visionboard', visionboardRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/gratitude', gratitudeRoutes);
app.use('/api/affirmations', affirmationRoutes);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, '0.0.0.0', () => {
      console.log('Server running on port ' + PORT);
    });
  })
  .catch((err) => {
    console.log('MongoDB connection error:', err.message);
  });
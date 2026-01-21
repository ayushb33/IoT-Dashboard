const express = require('express');
const cors = require('cors');
const http = require('http');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Routes - MAKE SURE ALL ARE UNCOMMENTED
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/devices', require('./routes/deviceRoutes'));
app.use('/api/telemetry', require('./routes/telemetryRoutes'));
app.use('/api/commands', require('./routes/commandRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

module.exports = { app, server };

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/meals', require('./routes/meals'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/history', require('./routes/history'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', app: 'SmartMeal API', version: '1.0.0' }));

// Init DB and start
initDb();
app.listen(PORT, () => {
  console.log(`🚀 SmartMeal API démarrée sur http://localhost:${PORT}`);
});

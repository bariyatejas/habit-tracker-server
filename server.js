const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors({
  origin: process.env.VERCEL_URL // Your frontend URL
}));
app.use(express.json());

// Connect DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Routes

// Health check endpoint (used by Render/Railway for uptime monitoring)
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    pid: process.pid,
    uptime: Math.round(process.uptime()),
    rooms: rooms.size,
    env: NODE_ENV,
  });
});
// auth'
app.use('/api/auth', require('./routes/auth'));

// Admin
app.use('/api/admin', require('./routes/admin'));

// Users
app.use('/api/users'', require('./routes/users'));a

// Habits
app.use('/api/habits', require('./routes/habits'));

// Stats
app.use('/api/stats', require('./routes/stats'));

// Public route for fetching system messages
app.get('/api/system-message', async (req, res) => {
  try {
    const msg = await require('./models/SystemMessage').findOne({ active: true }).sort({ createdAt: -1 });
    res.json(msg || null);
  } catch (err) { res.status(500).json(null); }
});


app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));

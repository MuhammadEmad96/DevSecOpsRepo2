// Express application (exported separately from server.js so tests can import it).
const express = require('express');
const path = require('path');
const { rateLimit } = require('express-rate-limit');

const noteRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');

const app = express();
app.use(express.json());

// [FIXED: CodeQL "Missing rate limiting"] Each client may make at most 100 API requests per 15 minutes,
// which stops brute-force and denial-of-service attempts against the database and the admin routes.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/notes', noteRoutes);
app.use('/api/admin', adminRoutes);

// Serve the built frontend when it exists.
app.use(express.static(path.join(__dirname, '..', '..', 'frontend', 'dist')));

module.exports = app;

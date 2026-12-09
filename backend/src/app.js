// Express application (exported separately from server.js so tests can import it).
const express = require('express');
const path = require('path');

const noteRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/notes', noteRoutes);
app.use('/api/admin', adminRoutes);

// Serve the built frontend when it exists.
app.use(express.static(path.join(__dirname, '..', '..', 'frontend', 'dist')));

module.exports = app;

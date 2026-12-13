// Admin routes: disk usage check and backup notification.
const express = require('express');
const path = require('path');
const { execFile } = require('child_process');
// [FIXED VULN-005] axios upgraded from 0.21.0 to 1.22.0 (fixes CVE-2020-28168, CVE-2021-3749, CVE-2023-45857).
const axios = require('axios');
const config = require('../config');

const router = express.Router();

// Only these folders can be checked. The user picks a name; the path itself never comes from the request.
const APP_ROOT = path.join(__dirname, '..', '..', '..');
const ALLOWED_FOLDERS = {
  backend: path.join(APP_ROOT, 'backend'),
  frontend: path.join(APP_ROOT, 'frontend'),
  scripts: path.join(APP_ROOT, 'scripts'),
};

router.get('/disk-usage', (req, res) => {
  const name = req.query.folder;
  if (!name) return res.status(400).json({ error: 'folder is required' });
  if (!Object.hasOwn(ALLOWED_FOLDERS, name)) {
    return res.status(400).json({ error: `folder must be one of: ${Object.keys(ALLOWED_FOLDERS).join(', ')}` });
  }
  // [FIXED VULN-009] Command injection: no shell is used (execFile), and the path comes from a fixed allow-list.
  execFile('du', ['-sh', ALLOWED_FOLDERS[name]], (err, stdout) => {
    res.type('text/plain').send(err ? 'disk usage check failed' : stdout);
  });
});

router.post('/notify-backup', async (req, res) => {
  if (!config.webhookUrl) return res.json({ sent: false, reason: 'no webhook configured' });
  try {
    await axios.post(config.webhookUrl, { text: 'Notes backup finished' });
    return res.json({ sent: true });
  } catch {
    return res.status(502).json({ sent: false });
  }
});

module.exports = router;

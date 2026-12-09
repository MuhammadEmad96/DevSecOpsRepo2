// Admin routes: disk usage check and backup notification.
const express = require('express');
const { exec } = require('child_process');
// [VULN-005][DEPENDENCY][CVE-2020-28168][High] Vulnerable dependency axios 0.21.0: axios 0.21.0 is vulnerable to SSRF through redirects (CVE-2020-28168), ReDoS (CVE-2021-3749) and CSRF token leakage (CVE-2023-45857). Fix: upgrade axios to 1.x.
const axios = require('axios');
const config = require('../config');

const router = express.Router();

router.get('/disk-usage', (req, res) => {
  const folder = req.query.folder;
  if (!folder) return res.status(400).json({ error: 'folder is required' });
  // [VULN-009][SAST][CWE-78][Critical] OS command injection: the folder parameter is placed into a shell command, so "/tmp; cat /etc/passwd" runs extra commands. Fix: validate the folder against an allow-list and use execFile('du', ['-sh', folder]) without a shell.
  exec('du -sh ' + req.query.folder, (err, stdout) => {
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

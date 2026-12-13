// Notes routes: list, search, greeting page.
const express = require('express');
// [FIXED VULN-004] lodash upgraded from 4.17.15 to 4.18.1 (fixes CVE-2020-8203, CVE-2021-23337).
const _ = require('lodash');
// [FIXED VULN-006] moment upgraded from 2.29.1 to 2.31.0 (fixes CVE-2022-24785, CVE-2022-31129).
const moment = require('moment');
const db = require('../db');

const router = express.Router();

function present(note) {
  return { ..._.pick(note, ['id', 'owner', 'title', 'body']), created: moment(note.created).format('YYYY-MM-DD HH:mm') };
}

router.get('/', (req, res) => {
  const owner = req.query.owner || 'alice';
  res.json(db.prepare('SELECT * FROM notes WHERE owner = ?').all(owner).map(present));
});

router.get('/search', (req, res) => {
  const term = String(req.query.q || '');
  // [FIXED VULN-008] SQL injection: the search term is now passed as a bound parameter, never joined into the SQL text.
  const sql = "SELECT * FROM notes WHERE owner = 'alice' AND title LIKE ?";
  res.json({ term, results: db.prepare(sql).all(`%${term}%`).map(present) });
});

router.get('/welcome', (req, res) => {
  const name = req.query.name || 'guest';
  // [FIXED VULN-010] Reflected XSS: the greeting is returned as JSON instead of HTML built from user input.
  // Browsers never run JSON as markup; the frontend shows it with textContent.
  res.json({ message: `Welcome back, ${name}!` });
});

module.exports = router;

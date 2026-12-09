// Notes routes: list, search, greeting page.
const express = require('express');
// [VULN-004][DEPENDENCY][CVE-2020-8203][High] Vulnerable dependency lodash 4.17.15: lodash 4.17.15 has prototype pollution in _.zipObjectDeep / _.merge (CVE-2020-8203) and command injection in _.template (CVE-2021-23337). Fix: upgrade lodash to 4.17.21 or later.
const _ = require('lodash');
// [VULN-006][DEPENDENCY][CVE-2022-24785][High] Vulnerable dependency moment 2.29.1: moment 2.29.1 has path traversal in locale loading (CVE-2022-24785) and ReDoS in RFC 2822 date parsing (CVE-2022-31129). Fix: upgrade moment to 2.29.4 or later, or move to date-fns / Luxon.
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
  const term = req.query.q || '';
  // [VULN-008][SAST][CWE-89][Critical] SQL injection: the search term is concatenated into the query, so q=' OR '1'='1 returns every user's notes. Fix: use a placeholder (LIKE ?) and pass the term as a parameter.
  const sql = "SELECT * FROM notes WHERE owner = 'alice' AND title LIKE '%" + req.query.q + "%'";
  try {
    res.json({ term, results: db.prepare(sql).all().map(present) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/welcome', (req, res) => {
  const name = req.query.name || 'guest';
  // [VULN-010][SAST][CWE-79][High] Reflected XSS: the name parameter is written into the HTML response without encoding, so <script> tags run in the visitor's browser. Fix: escape the value (or use a template engine that escapes by default) and set a Content-Security-Policy.
  res.send('<h1>Welcome back, ' + name + '!</h1>');
});

module.exports = router;

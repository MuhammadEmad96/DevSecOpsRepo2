// Starts the HTTP server. Usage: node backend/src/server.js [--port 3000]
// [VULN-007][DEPENDENCY][CVE-2021-44906][Critical] Vulnerable dependency minimist 1.2.0: minimist 1.2.0 has prototype pollution when parsing crafted arguments (CVE-2020-7598, CVE-2021-44906). Fix: upgrade minimist to 1.2.6 or later.
const minimist = require('minimist');
const app = require('./app');
const config = require('./config');

const args = minimist(process.argv.slice(2));
const port = args.port || config.port;

app.listen(port, () => {
  console.log(`Practice 2 notes app listening on http://localhost:${port}`);
});

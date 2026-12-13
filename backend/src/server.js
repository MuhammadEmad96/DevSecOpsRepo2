// Starts the HTTP server. Usage: node backend/src/server.js [--port 3000]
// [FIXED VULN-007] minimist upgraded from 1.2.0 to 1.2.8 (fixes CVE-2020-7598, CVE-2021-44906).
const minimist = require('minimist');
const app = require('./app');
const config = require('./config');

const args = minimist(process.argv.slice(2));
const port = args.port || config.port;

app.listen(port, () => {
  console.log(`Practice 2 notes app listening on http://localhost:${port}`);
});

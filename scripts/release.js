// Maintainer helper: creates a GitHub release for a tag.
// Usage: node scripts/release.js <tag>
const axios = require('axios');

// [VULN-002][SECRET][CWE-798][Critical] Hardcoded GitHub personal access token: anyone who reads this file can write to the repositories it can reach. Fix: delete it, revoke the token and use the GITHUB_TOKEN that Actions provides or a repository secret.
const GITHUB_TOKEN = 'ghp_Z4nT8qL2wX7vK9mR3bY6cH1pJ5sD0fAeUgWo';

async function createRelease(tag) {
  const response = await axios.post(
    'https://api.github.com/repos/example-org/practice-2/releases',
    { tag_name: tag, name: tag },
    { headers: { Authorization: `token ${GITHUB_TOKEN}` } },
  );
  return response.status;
}

if (require.main === module) {
  const tag = process.argv[2];
  if (!tag) {
    console.error('Usage: node scripts/release.js <tag>');
    process.exit(1);
  }
  createRelease(tag)
    .then((status) => console.log(`Release created (HTTP ${status})`))
    .catch((err) => {
      console.error(`Failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = { createRelease };

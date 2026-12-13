// Maintainer helper: creates a GitHub release for a tag.
// Usage: GITHUB_TOKEN=<token> node scripts/release.js <tag>
const axios = require('axios');

// [FIXED VULN-002] The hardcoded GitHub token was removed. The token now comes from the environment
// (in GitHub Actions, use the built-in GITHUB_TOKEN or a repository secret). The old token must be revoked.
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

async function createRelease(tag) {
  if (!GITHUB_TOKEN) throw new Error('GITHUB_TOKEN environment variable is not set');
  const response = await axios.post(
    'https://api.github.com/repos/example-org/practice-2/releases',
    { tag_name: tag, name: tag },
    { headers: { Authorization: `Bearer ${GITHUB_TOKEN}` } },
  );
  return response.status;
}

if (require.main === module) {
  const tag = process.argv[2];
  if (!tag) {
    console.error('Usage: GITHUB_TOKEN=<token> node scripts/release.js <tag>');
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

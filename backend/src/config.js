// Application configuration.
// WARNING: this project is intentionally insecure. The credential below is FAKE
// and exists only so the secret scanner (Gitleaks) has something to find.

module.exports = {
  port: process.env.PORT || 3000,
  awsRegion: 'eu-central-1',
  // [VULN-001][SECRET][CWE-798][Critical] Hardcoded AWS access key ID: a cloud credential committed to source control. Fix: remove it, rotate the key and load credentials from an IAM role or a secret manager.
  awsAccessKeyId: 'AKIAQ3RT7WZ5XN2KLM6P',
  backupBucket: 'notes-backups-example',
  webhookUrl: process.env.WEBHOOK_URL || '',
};

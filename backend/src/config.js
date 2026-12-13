// Application configuration. Credentials are never stored in the code:
// they come from environment variables (GitHub Actions secrets, a .env file kept out of git, or a secret manager).

module.exports = {
  port: process.env.PORT || 3000,
  awsRegion: process.env.AWS_REGION || 'eu-central-1',
  // [FIXED VULN-001] The hardcoded AWS access key was removed. The AWS SDK reads AWS_ACCESS_KEY_ID /
  // AWS_SECRET_ACCESS_KEY from the environment, or better, an IAM role. The old key must be revoked.
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
  backupBucket: process.env.BACKUP_BUCKET || 'notes-backups-example',
  webhookUrl: process.env.WEBHOOK_URL || '',
};

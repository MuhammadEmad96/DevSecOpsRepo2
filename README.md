# Notes app: DevSecOps Practice 2

> ✅ **The 10 planted vulnerabilities have been fixed** (see "Fixes" below and the Status column in `Vulnerabilities.xlsx`). The fake secrets were removed from the code but still exist in older Git commits, so the full-history Gitleaks scan keeps reporting them until the history is cleaned.

## Run locally

```bash
npm ci
npm run lint      # scripts/lint.sh
npm test          # scripts/test.sh
npm run build     # scripts/build.sh -> ./build
npm start         # http://localhost:3000
```

## The 10 planted vulnerabilities (now fixed)

| IDs | Category | Count | Found by |
|---|---|---|---|
| VULN-001 – 003 | Secrets: AWS access key, GitHub token, private key | 3 | Gitleaks (job 4) |
| VULN-004 – 007 | Vulnerable plugins: lodash, axios, moment, minimist | 4 | Snyk (job 5) |
| VULN-008 – 010 | Code: SQL injection, command injection, reflected XSS | 3 | CodeQL (job 6) |

Each one has a comment directly above the affected line:

```
// [VULN-008][SAST][CWE-89][Critical] SQL injection: <what is wrong>. Fix: <how to fix it>.
```

`Vulnerabilities.xlsx` lists all 10 with file, line, CWE/CVE, severity, fix and the local scan result.

## Pipeline (`.github/workflows/devsecops.yml`)

```
push (any branch) / pull request (to Dev, QA, main)
 ├─ 1. Lint ──► 2. Test ──► 3. Build (uploads "app-build") ─┐
 ├─ 4. Secrets scan (Gitleaks, full history) ───────────────┤
 ├─ 5. Dependency scan (Snyk) ──────────────────────────────┼──► 7. Deploy (push only: downloads "app-build", echo "Deploying")
 └─ 6. SAST (CodeQL) ───────────────────────────────────────┘
```

- **Security gates** only report on push and pull request, so deploy still runs. To make any finding block deploy, start a run by hand (*Actions → Run workflow*) and tick **enforce_security_gates**.
- **Gitleaks scans the whole history of every branch on every push** (`--log-opts=--all`), not only the new commits.
- **Results** from all three scanners appear under *Security → Code scanning*. Use the Branch filter to see branches other than `main`.

### Setup
1. Push to a GitHub repository with branches `Dev`, `QA` and `main` (names are case-sensitive).
2. Add the repository secret `SNYK_TOKEN`.
3. In *Settings → Code security*, keep CodeQL analysis on **Advanced**, not **Default setup**. With default setup on, GitHub rejects the CodeQL results this workflow uploads.
4. If GitHub's push protection blocks the push because of the fake GitHub token, allow it using the link in the error message.

## Fixes

| ID | Fix |
|---|---|
| VULN-001 – 003 | Secrets removed from the code. Credentials now come from environment variables (`AWS_ACCESS_KEY_ID`, `GITHUB_TOKEN`); `certs/server.key` deleted; `.env`, `*.key` and `*.pem` are in `.gitignore`. |
| VULN-004 – 007 | lodash 4.18.1, axios 1.22.0, moment 2.31.0, minimist 1.2.8 (npm audit: 0 vulnerabilities). |
| VULN-008 | SQL injection: bound parameter (`LIKE ?`). |
| VULN-009 | Command injection: `execFile` without a shell, folder chosen from a fixed allow-list. |
| VULN-010 | Reflected XSS: `/api/notes/welcome` returns JSON instead of HTML built from user input. |
| VULN-011 | Missing rate limiting (extra CodeQL finding): `express-rate-limit`, 100 API requests per 15 minutes per client. |

`backend/tests/app.test.js` has a regression test for each code fix.

### Environment variables
| Variable | Used by |
|---|---|
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` | Backups (or use an IAM role) |
| `GITHUB_TOKEN` | `scripts/release.js` |
| `WEBHOOK_URL` | Backup notifications |

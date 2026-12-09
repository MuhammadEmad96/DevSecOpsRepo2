# Notes app: DevSecOps Practice 2

> ⚠️ **Intentionally insecure.** This app contains 10 planted vulnerabilities so the DevSecOps pipeline has something to find. All secrets are **fake**. Never deploy it or reuse its code.

## Run locally

```bash
npm ci
npm run lint      # scripts/lint.sh
npm test          # scripts/test.sh
npm run build     # scripts/build.sh -> ./build
npm start         # http://localhost:3000
```

## The 10 planted vulnerabilities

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

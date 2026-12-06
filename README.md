# SentinelGRC

Portfolio **GRC-style risk register** built with React, Firebase Auth, and Firestore security rules.

The app demonstrates multi-tenant isolation ideas (tenant claims + rules), a simple Impact × Likelihood risk score, framework tags (NIST CSF / ISO 27001 style labels), and append-oriented audit log writes. It is a **learning MVP**, not a production GRC product.

## What works today

| Area | Status |
| --- | --- |
| Auth | Firebase Auth + `AuthContext` |
| Risk UI | Create/list risks, basic matrix component |
| Scoring | Client-side 5×5 Impact × Likelihood helper |
| Framework tags | Catalog labels in `frameworkCatalog.js` |
| Audit writes | `auditService` appends log documents |
| Firestore rules | Tenant-oriented rules + unit test file |
| CI | GitHub Actions workflow for security-oriented checks |

## Not claimed

- Full enterprise GRC suite or certified compliance automation
- Formal “Zero Trust product” architecture review
- Complete SOC 2 / ISO control library with evidence collection
- Production multi-tenant SaaS hardening beyond lab rules and tests

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite |
| Auth / data | Firebase Auth, Firestore |
| Rules tests | Firebase emulator unit tests (`src/tests/`) |
| CI | GitHub Actions (`.github/workflows/security-ci.yml`) |

## Run locally

```bash
npm ci
# Configure Firebase via .env.example → .env (do not commit secrets)
npm run dev
```

Security rules tests (when emulators are available):

```bash
npx firebase emulators:exec --only firestore "npm test"
```

## Limitations

- Single-developer portfolio scope; UI and services are intentionally compact.
- Risk scoring is a teaching matrix, not an actuarial model.
- Framework mappings are illustrative tags, not audited control evidence.
- Treat Firestore rules and CI as practice for AppSec/GRC engineering patterns.

## Author

**Danny Bermudez** — [GitHub](https://github.com/bermudd95)

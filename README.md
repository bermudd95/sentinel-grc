# SentinelGRC

Portfolio **GRC-style risk register** built with React, Vite, and Tailwind.

Interactive demo for Impact × Likelihood scoring, severity filters, a teaching 5×5 matrix, and example access-rule snippets. **Learning MVP only** — not a production GRC product.

## Run locally

```bash
npm ci
npm run dev
```

## What works in the UI

| Area | Status |
| --- | --- |
| About | Scope, how to use, limits (default landing view) |
| Risk register | List, filter by severity, detail pane, status updates |
| Add risk | Client-side form; score = Impact × Likelihood (1–5) |
| 5×5 matrix | Heat-style grid from current register entries |
| Example controls | Sample rule snippets (illustrative) |

## Not claimed

- Enterprise GRC suite or certified compliance automation
- Formal production multi-tenant SaaS hardening
- Complete SOC 2 / ISO control library with evidence collection
- Actuarial risk modeling

Optional Firebase Auth/Firestore paths and rule tests may still exist in the tree for learning experiments. The interactive UI runs on local synthetic state and does not require a live backend to explore.

## Related

The same register experience is embedded on the GRC tab of [soc-seceng-portfolio](https://soc-seceng-portfolio.vercel.app/#/sentinel-grc).

## Author

**Danny Bermudez** — [GitHub](https://github.com/bermudd95)

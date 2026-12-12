---
paths:
  - 'src/main.server.ts'
  - 'src/app/**/*.server.ts'
---

# Prerender code

This site has no server at runtime: this code runs only at build time, to prerender every route
(`outputMode: "static"`). The output is static files served as they are.

- Never read secrets or environment values into anything that reaches the browser: prerendered
  HTML, `TransferState` or the bundles.
- Prerendered pages must not depend on the build machine (no paths, hostnames, user names or
  dates that differ between builds) or on a visitor: there is no per-request content.
- Every route must also work client-side in both locales (`index.csr.html` is the fallback for
  routes that are not prerendered).
- Security headers are set by the hosting, not here. The Content-Security-Policy is defined once
  in `scripts/csp.mjs`; changing it needs the user's OK (CLAUDE.md, "Hosting constraints").

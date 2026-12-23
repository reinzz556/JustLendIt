# Security notes

Implemented: Argon2id password hashing; HMAC OTP/session hashes; HTTP-only SameSite cookies; OTP expiration, single-use state and throttling; backend ownership checks; transaction status checks; atomic Quest claim; authenticated image serving; signature-checked raster uploads; WebP re-encoding; security headers; admin role checks and audit records.

Limitations requiring review: the app trusts the last `X-Forwarded-For` hop and therefore relies on the parent proxy overwriting/appending that header correctly. No automated adversarial security suite or external penetration test has run. Risk flags and reputation rules are intentionally limited MVP logic. Admin bootstrap is an explicit command and prompts for the password without terminal echo.

Dependency audit found high advisories in Prisma 6 CLI transitive dependencies (`deepmerge-ts` and `effect`). The available automatic fix requires Prisma 7, a major migration; no forced upgrade was applied. PostCSS was pinned to a patched compatible version. Reassess the Prisma toolchain before treating the service as fully production-ready.

Never publish `.env`, backups, raw location fields, OTP/session hashes, or private report data. Configure SPF, DKIM and DMARC with the mail host for reliable email authentication.

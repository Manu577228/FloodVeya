# FloodVeya branding and compatibility boundary

FloodVeya is the sole public product name. Historical media has been withdrawn from the current repository; new captures should use the current interface.

The current simulation result exposes canonical FloodVeya fields; older payload aliases remain temporarily for separately deployed clients and saved benchmark results. The archived benchmark keeps its original measurement schema and values with renamed strategy keys; newly generated studies use schema 3.

Some internal identifiers remain unchanged until a coordinated migration: applied Flyway migrations, existing database credentials and volumes, deployed environment fallbacks, authentication and offline storage keys, quota counters, API contracts, and the existing backend provider URL. These are not public product branding.

## Migration checklist

1. Back up the database and inventory deployed configuration; keep credentials out of Git.
2. Provision and verify canonical deployment settings and backend host before switching routes and WebSocket clients.
3. Preserve offline outbox records, workspace ownership, rate-limit counters and applied migration checksums.
4. Test backend, frontend, and integrations together before removing compatibility identifiers.
5. Confirm health, authentication, data access, and rollback after the separately coordinated deployment.

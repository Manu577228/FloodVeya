# FloodVeya branding and compatibility boundary

FloodVeya is the sole public product name. Historical media has been withdrawn from the current repository; new captures should use the current interface.

The current simulation result exposes canonical FloodVeya fields; older payload aliases remain temporarily for separately deployed clients and saved benchmark results. The archived benchmark keeps its original measurement schema and values with renamed strategy keys; newly generated studies use schema 3.

The hosted Neon project and database use `FloodVeya`; new local databases use the same database name, with the local role `floodveya`. Existing local volumes can retain their original database, role, and password using the `FLOODVEYA_DB_NAME`, `FLOODVEYA_DB_USER`, and `FLOODVEYA_DB_PASSWORD` overrides. The hosted owner role is a separate credential; its name and password are not changed by the database rename.

Browser preferences, demo credentials, notification history, and field/operator session storage now use the `floodveya-` namespace. A targeted compatibility helper reads and mirrors the previous keys, and clears both keys on logout. IndexedDB outbox and snapshot names remain unchanged so pending reports and cached data cannot disappear during a staged deployment.

Other persistent identifiers remain unchanged deliberately: applied Flyway migrations, authentication cookies, cross-tab session locks, token issuers, HMAC domains, Kafka topics and consumer groups, quota counters, and legacy API payload aliases. Renaming these without separate migrations could invalidate sessions, discard queued events, or reset abuse limits. They are not public product branding.

## Migration checklist

1. Back up the database and inventory deployed configuration; keep credentials out of Git.
2. Use canonical environment-variable names for all deployments and verify the backend host before switching routes and WebSocket clients.
3. Preserve offline outbox records, workspace ownership, rate-limit counters and applied migration checksums.
4. Test backend, frontend, and integrations together before removing compatibility identifiers.
5. Confirm health, authentication, data access, and rollback after the separately coordinated deployment.

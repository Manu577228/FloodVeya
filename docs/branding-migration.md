# FloodVeya branding and compatibility boundary

FloodVeya is the public product name. The repository, Java package, application entry point, frontend assets, and README use FloodVeya.

## Legacy operational identifiers

Some `hydrogrid` strings are retained solely for backward compatibility, not public branding:

- `backend/src/main/resources/db/migration/V1__hydrogrid.sql` is a released Flyway migration. Do not rename or modify an applied migration; Flyway tracks migration versions and checksums.
- The default PostgreSQL database and user in `compose.yaml` remain `hydrogrid`. Changing them requires a planned database migration, backup, credential update, and validation against existing volumes.
- `HYDROGRID_*` environment-variable fallbacks in the Spring configuration and Compose files support existing deployments. Set the corresponding `FLOODVEYA_*` variables for new installations and migrate deployed secrets before removing old fallbacks.
- Any existing API payload keys, simulation strategy values, metric names, or historical release branch names should only be renamed with their clients, tests, and dashboards in the same versioned change.

## Production migration checklist

1. Back up PostgreSQL and capture the deployed environment-variable names and secret references without committing secret values.
2. Set the `FLOODVEYA_*` equivalents in the deployment platform; confirm that application startup, authentication, data sources, and integrations work.
3. If database/user renaming is necessary, perform it as a separately reviewed maintenance operation, including ownership and connection-string updates.
4. Update consumers of any renamed metrics or API fields and run backend, frontend, and end-to-end tests.
5. Only after verifying deployments and rollback procedures, remove the legacy compatibility fallbacks.

This file documents why the remaining historical identifiers are not user-facing product branding.

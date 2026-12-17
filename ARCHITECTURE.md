# CartNest architecture

- `apps/buyer`: public React/Vite storefront
- `apps/seller`: seller React/Vite portal
- `apps/admin`: restricted React/Vite console
- `apps/api`: Express REST API and Prisma data model
- `packages/shared`: locale and currency helpers

Development API catalogue data is process-memory for a zero-credential local preview. Docker Compose supplies PostgreSQL, and `apps/api/prisma/schema.prisma` defines the planned persistent domain.

# CartNest API v1

## Base URL
`http://localhost:4000/api/v1`

## Endpoints
- `GET /health` - API process status
- `GET /catalogue?q=&department=&storage=&sort=&page=&limit=` - searchable catalogue
- `GET /products/:id` - product and alternate offers
- `GET /cart/:cartId` - read cart
- `PUT /cart/:cartId` - replace cart
- `POST /checkout` - create a local demo order; use `Idempotency-Key`
- `GET /orders` - list demo orders
- `GET /orders/:id` - get an order
- `GET /sellers/:id/dashboard` - seller demo metrics

## Notes
The current development API intentionally uses isolated process memory. It is not a persistent database and resets when the server restarts. PostgreSQL/Prisma schema and Docker configuration are provided for the next persistence stage.

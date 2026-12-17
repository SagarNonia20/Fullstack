# CartNest implementation coverage

| Requirement | Route / implementation | Status | Test |
|---|---|---|---|
| Buyer catalogue and search | `/`, `/search`, `GET /api/v1/catalogue` | Implemented demo | Manual/build |
| Product detail and alternate offers | `/product/:id`, `GET /api/v1/products/:id` | Implemented demo | Manual/build |
| Guest cart and checkout | `/cart`, `/checkout`, cart local storage | Implemented demo | Manual/build |
| Idempotent local checkout | `POST /api/v1/checkout` | Implemented in-memory | API test needed |
| Split shipments | checkout response `shipments` | Implemented demo | Manual |
| Seller portal | `http://localhost:4174` | Implemented shell | Build |
| Admin console | `http://localhost:4175` | Implemented shell | Build |
| 120+ seeded products | API catalogue generated from 20 departments | Implemented synthetic | Not persisted |
| PostgreSQL/Prisma | `apps/api/prisma/schema.prisma`, Docker Compose | Schema/provider configured | Docker not available in this environment |
| Payment providers | Local simulator | Simulation | Manual |
| Authentication | Demo account entry only | Remaining | Not implemented |
| Real uploads/storage | Local adapter not implemented | Remaining | Not implemented |
| Reviews and Q&A | UI components absent | Remaining | Not implemented |
| Full settlement/returns | Seller shell / API partial | Remaining | Not implemented |

## Remaining gaps
- Persistent PostgreSQL-backed CRUD and migrations
- Full authentication, CSRF, sessions and role enforcement
- Complete payments, webhook verification and stock transactions
- Reviews, returns, support, subscriptions and live shopping services

## Verification
- `npm.cmd run build`: buyer, seller and admin builds passed on 2026-12-17.
- `npm.cmd run test`: 1 buyer test and 2 API tests passed.
- HTTP verification: API health, buyer, seller and admin returned 200 OK; catalogue filtering returned 200.
- Automated browser screenshots and Playwright widths not yet collected in this session.
- No live payment, email, carrier or external AI integration is claimed.

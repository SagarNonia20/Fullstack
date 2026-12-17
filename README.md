# CartNest Marketplace

CartNest is an independent Indian multi-vendor marketplace demo. It has separate buyer, seller and admin React entry points and a shared Express API.

## Prerequisites
- Windows 10/11
- Node.js 18 or newer
- Optional Docker Desktop for PostgreSQL

## Exact Windows PowerShell startup
```powershell
Set-Location "C:\Users\sagar\OneDrive\Desktop\New folder"
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

If `npm.cmd` is blocked by organisation policy, run commands from Command Prompt instead:
```bat
npm install
npm run dev
```

## URLs
- Buyer: http://localhost:4173
- Seller: http://localhost:4174
- Admin: http://localhost:4175
- API: http://localhost:4000
- API health: http://localhost:4000/api/v1/health

## Optional PostgreSQL
```powershell
docker compose up -d
npm.cmd run prisma:generate
npm.cmd run prisma:migrate
```

## Build and test
```powershell
npm.cmd run build
npm.cmd run test
npm.cmd run lint
```

## Demo flow
1. Open the buyer at port 4173 and search for a phone.
2. Open a product and add an offer.
3. Open the cart and continue to checkout.
4. Enter a six-digit PIN and choose the payment simulator.
5. Place the order, then open **Your Orders** and track it.
6. Open the seller and admin portals from the header links.

Demo accounts:
- Buyer: `buyer@cartnest.local`
- Seller A: `seller-a@cartnest.local`
- Seller B: `seller-b@cartnest.local`
- Admin: `admin@cartnest.local`

All credentials are development placeholders; authentication is not live.

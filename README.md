# Aurelia Antiques

A full-stack antique e-commerce and store-operations application built with Next.js 16.5, React 19, TypeScript, Prisma ORM 6 and PostgreSQL. Use Node.js 20.9 or newer. The project includes a public storefront and journal, customer accounts, a role-protected operations workspace, and an idempotent demo-data seed.

## Architecture and modules

- **Web:** Next.js 16 App Router with server-rendered pages and API route handlers. The storefront and operational screens query PostgreSQL through Prisma; there is no localStorage database or hardcoded product/customer dataset in the UI.
- **Database:** PostgreSQL, modeled in `prisma/schema.prisma`; the checked-in initial migration is in `prisma/migrations/`.
- **Authentication:** Email/password login and customer registration. Passwords are hashed with bcrypt (`bcryptjs`, 12 rounds). Sessions are signed with `jose` and stored in an HTTP-only, same-site cookie.
- **Authorization:** Database-backed `Role`, `Permission` and `RolePermission` records. Route handlers and protected workspace pages check permissions on the server.
- **Storefront:** A public, database-backed editorial home page, product browsing and search, category pages, product details, curated edits, journal articles, contact enquiries and service information. Guests can add and adjust basket items; the browser persists only product IDs and quantities in localStorage, while product names, prices and availability are reloaded from PostgreSQL. Checkout and customer account pages require a customer sign-in.
- **Operations workspace:** Overview, products, orders/payments, customers, inventory and movement ledger, enquiries/leads/quotations, editorial, coupons, review moderation, role/settings inspection.
- **Order flow:** A dedicated protected checkout preserves the `/checkout` destination through sign-in or registration. The order API validates active products and stock inside a PostgreSQL transaction, creates order items and a pending payment, applies configured tax/shipping and any valid offer code, and records stock movements. This starter has no payment-gateway integration; available payment preferences are cash on delivery and bank transfer, and card processing is not represented as completed payment.

The database seed creates 9 roles (8 staff roles plus Customer), the role permissions, 8 staff accounts, 30 customers, 12 categories, 10 collections, 50 products with inventory, 40 orders and payments, 25 enquiries, 15 leads, 15 quotations, 20 reviews, 12 coupons, 10 editorial posts, 5 blog categories, customer addresses, inventory opening movements, CRM notes, notifications, activity records and store settings. Seeded images use Unsplash image URLs.

## PostgreSQL and environment setup

### 1. Get a PostgreSQL database

Use a PostgreSQL database you control. You can use a local PostgreSQL installation or create a database with a managed provider such as Neon, Supabase, Railway or a cloud database service. Create the database and a user with permission to create tables and indexes in it, then copy the provider's PostgreSQL connection URI. This project does **not** install PostgreSQL, provision a database, or include Docker configuration.

### 2. Configure `.env`

Copy the template and replace every placeholder with your own values:

```bash
cp .env.example .env
```

Required values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME?schema=public"
AUTH_SECRET="a-private-random-secret-at-least-32-characters-long"
```

- `DATABASE_URL` is the connection URI from your local or hosted PostgreSQL provider. If the provider supplies an SSL URI or query parameters, use its full connection string. URL-encode reserved characters in the username or password when required by the provider.
- `AUTH_SECRET` signs application session cookies. Generate a private value with `openssl rand -base64 32` and paste the output into `.env`. Do not use the example value in production.
- No other service credentials or `NEXT_PUBLIC_*` variables are required by this application. Do not commit `.env`; it is ignored by Git.

### 3. Install, migrate, seed and start

Run these commands from the project root, in this order, after `.env` contains your database URL and auth secret:

```bash
npm install

# Generate the Prisma Client from prisma/schema.prisma
npm run db:generate

# Apply the checked-in initial PostgreSQL migration
npm run db:migrate

# Explicitly seed demo records (this command is not run for you)
npm run db:seed

# Start the development application
npm run dev
```

The Prisma seed command is configured in `package.json` as `tsx prisma/seed.ts`, which is compatible with the Prisma 6 version pinned by this project. The seed is idempotent and uses unique keys/upserts; it can be run again to update the same demo records. It will connect only to the database in your `DATABASE_URL`.

If you later edit the Prisma schema, create and apply a named development migration with:

```bash
npm run db:migrate -- --name describe-your-change
```

For a deployment environment where migrations have already been created and reviewed, use `npm run db:deploy`. Do not use `prisma migrate reset` against data you need to keep.

### 4. Open the application

With the development server running, visit:

- `http://localhost:3000/` — public Aurelia storefront
- `http://localhost:3000/products` — public catalogue (staff catalogue management is at `/admin/products`)
- `http://localhost:3000/categories` and `http://localhost:3000/search` — public browsing and search
- `http://localhost:3000/cart` — guest-friendly basket, retained on the same device
- `http://localhost:3000/checkout` — protected customer checkout; a guest is returned here after sign-in or registration
- `http://localhost:3000/about`, `/shipping`, `/faqs`, `/contact` — public store information and enquiries
- `http://localhost:3000/journal` — published editorial
- `http://localhost:3000/login` — staff and customer sign-in
- `http://localhost:3000/register` — create a customer account
- `http://localhost:3000/account` — protected customer account
- `http://localhost:3000/dashboard` — staff workspace after sign-in

The first seeded staff login is `admin@aurelia.test`. Seeded demo passwords and all staff roles are documented in [`DEMO_CREDENTIALS.md`](./DEMO_CREDENTIALS.md). Do not expose these development accounts in production.

### 5. Inspect seeded database records with Prisma Studio

After migrations and seeding have completed, run this in another terminal:

```bash
npm run db:studio
```

Prisma Studio opens a browser interface (normally `http://localhost:5555`) for inspecting and editing tables such as `User`, `Role`, `Product`, `Inventory`, `Order`, `Enquiry`, `Lead`, `Quotation`, `Review`, `Coupon` and `BlogPost`. Studio uses the same `DATABASE_URL` from `.env`.

## Environment file template

`.env.example` contains placeholders only. It intentionally has no real credentials. Copy it to `.env` and replace the values before running Prisma commands.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Build the production application |
| `npm start` | Start the production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Apply development migrations |
| `npm run db:deploy` | Apply reviewed migrations in deployment environments |
| `npm run db:seed` | Explicitly seed the configured database |
| `npm run db:studio` | Open Prisma Studio |

## Production checklist

Before production, replace the demo auth secret, remove or rotate all demo users, review tax/shipping settings, configure a real email and payment provider if needed, replace demo contact details, review privacy/retention requirements, and deploy only after reviewing database migrations. The starter currently records checkout payment as pending and does not charge a card.

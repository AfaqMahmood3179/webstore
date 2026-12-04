# Custom Leather & Apparel Web Store (Phase 1)

An e-commerce storefront and admin panel built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Supabase** (Postgres, Auth, Storage, RLS), **Zustand**, and **Zod**, ready for **Vercel** deployment.

## Features (Phase 1)

- **Catalog:** Ready leather products (jackets, wallets, belts, clutches, hand bags, school bags, women bags, pants) and customizable apparel placeholders (uniforms, bags, caps, shirts, hoodies).
- **Shop & Cart:** Home page, category & shop pages with price filters and sorting, product detail page with gallery, size/color variant selection, stock checks, disabled "Customize (Coming soon)" indicator for Phase 2 products, and persistent Zustand cart.
- **Auth & Security:** Email/password signup and login, automatic profile creation on sign up, strict Row Level Security (RLS) on all tables and storage buckets, role-escalation protection, and server-side authoritative Cash on Delivery (COD) order creation via Postgres RPC (`create_cod_order`).
- **Admin Panel (`/admin`):** Middleware + server-checked admin protection, dashboard metrics, full Product CRUD with multi-image upload and variant management, Category management, and Order status management.

---

## 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Wait for the database to finish provisioning.
3. Open **Project Settings -> API** and copy:
   - Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon` public key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `service_role` secret key (`SUPABASE_SERVICE_ROLE_KEY`)

---

## 2. Run Database Migrations

Run the three SQL migration files in order inside the **Supabase SQL Editor** (or via Supabase CLI `supabase db push`):

1. [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)
2. [`supabase/migrations/0002_rls_and_storage.sql`](supabase/migrations/0002_rls_and_storage.sql)
3. [`supabase/migrations/0003_order_functions.sql`](supabase/migrations/0003_order_functions.sql)

This creates all Phase 1 + Phase 2 tables, triggers, RLS policies, the `create_cod_order` function, and the `product-images` and `user-uploads` storage buckets.

---

## 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase keys:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code or commit `.env.local`.

---

## 4. Install Dependencies & Load Seed Data

Install packages:

```bash
npm install
```

Load sample categories, products, images, and variants with one command:

```bash
npm run seed
```

*(Alternatively, you can paste `supabase/seed.sql` into the Supabase SQL Editor.)*

---

## 5. Make a User an Admin

1. Start the app or sign up via `/signup` in the browser to create your user account.
2. In the **Supabase SQL Editor**, promote your user to `admin` (replace the email with your signup email):

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'your-admin@example.com'
);
```

3. Log in and visit `/admin`.

---

## 6. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## 7. Security Verification Checklist

- **Admin Protection:** Visiting `/admin` while logged out redirects to `/login?redirect=/admin`; visiting `/admin` as a `customer` redirects to `/?error=unauthorized`.
- **RLS Order Isolation:** A normal user querying `orders` or visiting `/account/orders/<other-user-order-id>` cannot read another user's orders.
- **Role Escalation Protection:** A normal user cannot update their own `profiles.role` to `'admin'` (blocked by `check_profile_role_change` trigger).
- **Authoritative Pricing:** Checkout sends only `{ productId, variantId, quantity }` and `create_cod_order` calculates all unit prices and totals directly from Postgres.

---

## 8. Deploy to Vercel

1. Push your repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Add the four environment variables from `.env.local` in Vercel **Project Settings -> Environment Variables** (updating `NEXT_PUBLIC_SITE_URL` to your production domain).
4. Deploy.

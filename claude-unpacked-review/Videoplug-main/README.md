# BEST SELLER

React + Vite storefront and admin workspace.

## Product rules
- Customers browse anonymously. There is no customer login, registration, customer profile, or customer PII collection.
- Product records contain catalogue details, a cover (image/video), a promotional preview (image/video), and manually entered content size (MB/GB).
- The system does not upload, store, or distribute downloadable product files.
- Order enquiries contain only a reference, product, payment method, amount, status, and timestamp.

## Backend foundation (Supabase)
This repository now includes a Supabase schema foundation. Create a **new Supabase project for BEST SELLER**; do not reuse credentials or the project from MarketLedger.

1. In the new project's SQL Editor, run `supabase/migrations/202612200001_initial_schema.sql`.
2. Copy `.env.example` to `.env.local` and set the project's URL and publishable/anon key.
3. Create the first administrator in Supabase Authentication (invite/create the owner user; public sign-up must remain disabled).
4. Add that user's Auth UUID to `public.store_admins` with role `owner` using the SQL Editor. Never expose a service-role key in Vite/browser code.
5. Configure deployment environment variables using the same two public values.

### Security notes
- Row Level Security is enabled for all application tables.
- Public users can read published products and enabled public configuration, and can create an order enquiry through the database function. They cannot read orders.
- Only authenticated users listed in `store_admins` can administer store data.
- The media bucket is restricted to cover/preview media. There is deliberately no downloadable product-file bucket or database field.
- Payment credentials must be stored server-side in a trusted backend, never in frontend environment variables.
- Creating an order enquiry does not confirm payment. Only a verified manual check or trusted payment-provider webhook should move an order to Payment Received.

## Current implementation status
The existing React admin interface is still a localStorage preview and is not yet wired to this schema. Do not treat it as secure production authentication or cross-device persistence. The next integration phase must connect the storefront/admin data service, Supabase Auth protected admin routes, and media uploads.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

Developer: Suleiman_cr7

# FREE JMI – CJMRC Student Portal

Academic management portal built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase** (PostgreSQL, Row-Level Security, Auth, Storage, and Edge Functions).

## Local Preview Development

```bash
npm install
npm run dev
```

When `.env` is not configured, the portal runs in **Local Preview Mode** (using browser `localStorage` for demonstration testing).

## Connecting Live Supabase Backend

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_portal_schema.sql` and `supabase/migrations/002_portal_seed.sql` in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Create your administrator user in Supabase Authentication, then assign an admin role in SQL:
   ```sql
   update public.profiles
   set role_code = 'super_admin'
   where email = 'your-admin@domain.com';
   ```
5. Optional Payment Gateway Verification (Paystack / Flutterwave):
   - Deploy `supabase/functions/verify-payment/index.ts`.
   - Set server secrets via `supabase secrets set PAYSTACK_SECRET_KEY=... FLUTTERWAVE_SECRET_KEY=...`.
   - Never expose secret keys in frontend `.env` files.

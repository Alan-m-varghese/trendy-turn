# Trendy Turn — Online Shoppy

Production Next.js 15 App Router e-commerce storefront and Merchant Admin Console (`/admin`) built with TypeScript, Tailwind CSS, Supabase (PostgreSQL + Auth + RLS), Cloudinary signed media uploads, Razorpay Standard Checkout + Webhooks, and Resend transactional emails.

## 1. Local Setup

1. Copy `.env.example` to `.env.local` and fill in your credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://trendyturn.in`)
2. Run `supabase/schema.sql`, `supabase/rls_policies.sql`, and `supabase/seed.sql` in the Supabase SQL Editor.
3. Promote an admin user in Supabase SQL:
   ```sql
   update public.profiles set role = 'admin' where id = '<your-auth-user-uuid>';
   ```
4. Install and start locally:
   ```bash
   npm install
   npm run dev
   ```

## 2. Razorpay Webhook Setup

Configure a webhook in the Razorpay Dashboard pointing to:
- **URL**: `https://<your-domain>/api/webhooks/razorpay`
- **Secret**: Matches `RAZORPAY_WEBHOOK_SECRET`
- **Events**: `payment.captured`, `payment.failed`

## 3. Deployment

### Option A: Netlify (Recommended for Node.js SDKs)
Includes `netlify.toml` configured with `@netlify/plugin-nextjs`:
- **Build command**: `npm run build`
- **Publish directory**: `.next`
- **Node version**: `22`
- Set all `.env.example` environment variables in **Site Configuration → Environment Variables**.

### Option B: Cloudflare Pages / Workers (OpenNext)
Includes `wrangler.toml` with `nodejs_compat` enabled for `node:crypto`, Razorpay, and Cloudinary streams:
- Install OpenNext Cloudflare adapter when deploying: `npm install -D @opennextjs/cloudflare`
- **Build command**: `npx opennextjs-cloudflare build`
- **Deploy command**: `npx opennextjs-cloudflare deploy`
- Set all `.env.example` variables as Secrets / Environment Variables in Cloudflare.

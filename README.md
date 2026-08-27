# FaceForge AI

Premium Next.js SaaS starter for consent-first AI face/video transformation. The product UI is production-oriented and the external service wiring is included for Supabase Auth/Storage/Database and Stripe subscriptions.

## What is connected
- Supabase email/password authentication
- Google OAuth callback flow
- Supabase profile + credits database
- Private Supabase Storage bucket for uploaded media
- Consent recorded on every generation request
- Credit consumption (1 credit per generation)
- Persistent project history
- Project deletion
- Stripe Checkout for Creator/Pro subscriptions
- Stripe webhook for subscription activation/cancellation
- Responsible-AI reporting form
- Mock generation adapter that never claims a real AI model ran

## Before deploying
You must create your own Supabase and Stripe projects and add their credentials. Secrets cannot safely be bundled into GitHub source code.

### 1. Supabase
Create a project at Supabase, then open **SQL Editor** and run `supabase/schema.sql` in full.

In Supabase **Authentication > Providers**:
- Enable Email provider.
- Enable Google if you want Google login.
- For Google OAuth, add the callback URL: `https://YOUR-VERCEL-DOMAIN/auth/callback`.
- Add your local callback too if developing locally: `http://localhost:3000/auth/callback`.

Copy these values from **Project Settings > API**:
- Project URL → `NEXT_PUBLIC_SUPABASE_URL`
- anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- service role key → `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose this in browser code)

### 2. Stripe
Create two recurring prices in Stripe:
- Creator
- Pro

Copy their Price IDs into:
- `STRIPE_CREATOR_PRICE_ID`
- `STRIPE_PRO_PRICE_ID`

Add:
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

Create a Stripe webhook endpoint:
`https://YOUR-VERCEL-DOMAIN/api/stripe/webhook`

Listen for:
- `checkout.session.completed`
- `customer.subscription.deleted`

Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET`.

### 3. Vercel
Push this folder to GitHub, import the repository into Vercel, and add the same environment variables under **Project Settings → Environment Variables**. Deploy.

You do not need a custom `vercel.json` for this project.

### 4. AI provider
The `/api/generate` route intentionally uses a safe mock adapter. It stores the request/project and consumes a credit, but it does **not** pretend that an AI model generated an output.

When you choose an actual authorized AI provider, replace the mock section in `app/api/generate/route.ts` with a server-side provider call. Keep the consent check and `consent_confirmed` database field. Never expose provider API keys in client-side code.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Routes
- `/` landing page
- `/studio` authenticated creation studio
- `/projects` authenticated project history
- `/pricing` Stripe subscription checkout
- `/login` authentication
- `/signup` authentication
- `/settings` profile + credits
- `/report` abuse/unauthorized-content reporting
- `/auth/callback` Supabase OAuth callback

## Safety
FaceForge AI is designed for media users have permission to use. The studio requires an explicit consent confirmation before generation. Generated projects are labeled AI-generated. The reporting flow provides a basic path for suspected abusive or unauthorized content.

## Vercel deployment checklist

1. Push the contents of this folder to GitHub.
2. Import the repository into Vercel.
3. Add every variable from `.env.example` in Vercel Project Settings → Environment Variables.
4. In Supabase SQL Editor, run `supabase/schema.sql`.
5. In Supabase Authentication → URL Configuration, set Site URL to your Vercel URL and add `/auth/callback` to Redirect URLs.
6. In Stripe, create the Creator and Pro recurring prices and set their Price IDs in Vercel.
7. Create a Stripe webhook pointing to `/api/stripe/webhook` and add the signing secret.
8. Redeploy after saving environment variables.

The app uses a mock generation adapter until a real AI provider is configured. It never claims that mock output was produced by an AI model.

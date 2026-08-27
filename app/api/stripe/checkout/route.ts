import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';
const prices: Record<string,string|undefined> = { creator: process.env.STRIPE_CREATOR_PRICE_ID, pro: process.env.STRIPE_PRO_PRICE_ID };
export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Stripe is not configured.' }, { status: 503 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { plan } = await request.json();
  const price = prices[plan];
  if (!price) return NextResponse.json({ error: 'Plan is not configured.' }, { status: 400 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const session = await stripe.checkout.sessions.create({ mode: 'subscription', customer_email: user.email || undefined, line_items: [{ price, quantity: 1 }], success_url: `${new URL(request.url).origin}/pricing?success=1`, cancel_url: `${new URL(request.url).origin}/pricing?canceled=1`, metadata: { user_id: user.id, plan } });
  return NextResponse.json({ url: session.url });
}

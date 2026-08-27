import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Stripe webhook is not configured.' }, { status: 503 });
  const signature = request.headers.get('stripe-signature');
  const raw = await request.text();
  if (!signature) return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(raw, signature, secret); } catch { return NextResponse.json({ error: 'Invalid signature' }, { status: 400 }); }
  const supabase = createAdminClient();
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.user_id;
    const plan = session.metadata?.plan;
    if (userId && plan) await supabase.from('profiles').update({ plan, stripe_customer_id: typeof session.customer === 'string' ? session.customer : null, credits: plan === 'pro' ? 2000 : 500 }).eq('id', userId);
  }
  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription;
    const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
    await supabase.from('profiles').update({ plan: 'free', credits: 10 }).eq('stripe_customer_id', customerId);
  }
  return NextResponse.json({ received: true });
}

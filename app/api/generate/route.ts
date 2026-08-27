import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  if (!body.consent || !body.fileName) return NextResponse.json({ error: 'Consent and media are required.' }, { status: 400 });
  const { data: creditOk, error: creditError } = await supabase.rpc('consume_credit', { p_user_id: user.id });
  if (creditError || !creditOk) return NextResponse.json({ error: 'You are out of credits. Choose a paid plan to continue.' }, { status: 402 });
  const { data, error } = await supabase.from('projects').insert({ user_id: user.id, name: body.name || 'Untitled creation', mode: body.mode || 'Face transformation', status: 'processing', consent_confirmed: true, source_file_name: body.fileName, source_path: body.sourcePath || null, duration_seconds: Number(body.duration || 12) }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  // Safe mock adapter: no AI provider is claimed or called until one is configured.
  return NextResponse.json({ project: data, mock: true, message: 'Demo generation started. Connect an AI provider to replace this mock adapter.' });
}

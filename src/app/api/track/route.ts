import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createPublicClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

const payloadSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('calendar'),
    eventId: z.string().uuid(),
    provider: z.enum(['google', 'apple', 'outlook']),
  }),
  z.object({
    type: z.literal('registration'),
    eventId: z.string().uuid(),
  }),
]);

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  }

  const supabase = createPublicClient();
  if (!supabase) return new NextResponse(null, { status: 204 });

  const payload = parsed.data;
  const { error } =
    payload.type === 'calendar'
      ? await supabase.from('calendar_clicks').insert({ event_id: payload.eventId, provider: payload.provider })
      : await supabase.from('registration_clicks').insert({ event_id: payload.eventId });

  if (error) {
    return NextResponse.json({ error: "Impossible d'enregistrer la statistique" }, { status: 422 });
  }
  return new NextResponse(null, { status: 204 });
}

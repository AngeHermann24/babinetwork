import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/prisma';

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

  const prisma = getPrisma();
  if (!prisma) return new NextResponse(null, { status: 204 });

  const payload = parsed.data;
  try {
    if (payload.type === 'calendar') {
      await prisma.calendarClick.create({ data: { event_id: payload.eventId, provider: payload.provider } });
    } else {
      await prisma.registrationClick.create({ data: { event_id: payload.eventId } });
    }
  } catch {
    return NextResponse.json({ error: "Impossible d'enregistrer la statistique" }, { status: 422 });
  }
  return new NextResponse(null, { status: 204 });
}

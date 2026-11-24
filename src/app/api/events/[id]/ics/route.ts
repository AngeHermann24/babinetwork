import { NextResponse } from 'next/server';
import { buildIcs } from '@/lib/calendar';
import { getPublishedEventById } from '@/lib/events';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Identifiant invalide' }, { status: 400 });
  }

  const event = await getPublishedEventById(params.id);
  if (!event) {
    return NextResponse.json({ error: 'Événement introuvable' }, { status: 404 });
  }

  return new NextResponse(buildIcs(event), {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${event.slug}.ics"`,
      'Cache-Control': 'public, max-age=0, s-maxage=300',
    },
  });
}

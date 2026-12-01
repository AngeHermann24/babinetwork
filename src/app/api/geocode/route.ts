import { NextResponse, type NextRequest } from 'next/server';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

interface NominatimResult {
  place_id: number;
  name?: string;
  display_name: string;
  address?: {
    road?: string;
    suburb?: string;
    neighbourhood?: string;
    quarter?: string;
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
  };
}

export interface GeocodingSuggestion {
  id: number;
  /** Libellé complet affiché dans la liste. */
  label: string;
  /** Nom du lieu (1re partie du libellé). */
  name: string;
  /** Portion « adresse » (rue, quartier) du libellé. */
  address: string;
  city: string;
}

/** Recherche d'adresses en Côte d'Ivoire via Nominatim (OpenStreetMap), limitée à 5 suggestions. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (q.length < 3) return NextResponse.json({ suggestions: [] });

  try {
    const params = new URLSearchParams({
      format: 'jsonv2',
      addressdetails: '1',
      countrycodes: 'ci',
      limit: '5',
      q,
    });
    const response = await fetch(`${NOMINATIM}?${params}`, {
      headers: { 'User-Agent': 'BabiNetwork/1.0 (contact@babi-network.com)', Accept: 'application/json' },
      next: { revalidate: 86_400 },
    });
    if (!response.ok) return NextResponse.json({ suggestions: [] });

    const results = (await response.json()) as NominatimResult[];
    const suggestions: GeocodingSuggestion[] = results.map((result) => {
      const parts = result.display_name.split(', ');
      const addr = result.address ?? {};
      return {
        id: result.place_id,
        label: result.display_name,
        name: result.name || parts[0],
        address: parts.slice(1, 4).join(', '),
        city: addr.city ?? addr.town ?? addr.village ?? addr.municipality ?? addr.county ?? '',
      };
    });
    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}

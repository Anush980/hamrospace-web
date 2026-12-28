import { NextResponse, type NextRequest } from 'next/server';
import { getHomeRecommendations } from '@/lib/server/recommendations';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const lat = sp.get('lat') !== null ? Number(sp.get('lat')) : undefined;
  const lng = sp.get('lng') !== null ? Number(sp.get('lng')) : undefined;
  const radius = sp.get('radiusKm') !== null ? Number(sp.get('radiusKm')) : undefined;
  const hasPoint = lat !== undefined && lng !== undefined;
  if (hasPoint && (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)) {
    return NextResponse.json({ error: 'Invalid location' }, { status: 400 });
  }
  try {
    const result = await getHomeRecommendations({
      mode: hasPoint ? 'nearest' : 'best_match',
      lat: hasPoint ? lat : undefined,
      lng: hasPoint ? lng : undefined,
      radiusKm: hasPoint && radius !== undefined && Number.isFinite(radius) ? Math.min(Math.max(radius, 1), 100) : undefined,
      pageSize: 8,
    });
    return NextResponse.json({ items: result.items });
  } catch {
    return NextResponse.json({ error: 'Recommendations unavailable' }, { status: 503 });
  }
}

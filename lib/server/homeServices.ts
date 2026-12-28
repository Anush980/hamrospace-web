import 'server-only';
import { apiGet } from './api';
import { resolveImage } from './mappers';

export interface ServiceCategory {
  id: string;
  name: string;
  iconKey?: string;
  description?: string;
}

export interface HomeService {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryIconKey?: string;
  name: string;
  photoUrl: string | null;
  description?: string;
  servicesOffered?: string;
  serviceCharge?: number;
  phoneNumber?: string;
  whatsappNumber?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
}

interface RawCategory {
  id: string;
  name: string;
  iconKey?: string;
  description?: string;
  active?: boolean;
}

interface RawService {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryIconKey?: string;
  name: string;
  photoUrl?: string | null;
  description?: string;
  servicesOffered?: string;
  serviceCharge?: number;
  phoneNumber?: string;
  whatsappNumber?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
}

interface RawPage<T> {
  content?: T[];
  page?: number;
  totalElements?: number;
  totalPages?: number;
  hasNext?: boolean;
}

function mapService(s: RawService): HomeService {
  return {
    id: s.id,
    categoryId: s.categoryId,
    categoryName: s.categoryName,
    categoryIconKey: s.categoryIconKey,
    name: s.name,
    photoUrl: resolveImage(s.photoUrl),
    description: s.description,
    servicesOffered: s.servicesOffered,
    serviceCharge: s.serviceCharge,
    phoneNumber: s.phoneNumber,
    whatsappNumber: s.whatsappNumber,
    address: s.address,
    city: s.city,
    latitude: s.latitude,
    longitude: s.longitude,
    distanceKm: typeof s.distanceKm === 'number' ? s.distanceKm : undefined,
  };
}

export async function getHomeServiceCategories(): Promise<ServiceCategory[]> {
  try {
    const raw = await apiGet<RawCategory[]>('/v1/home-services/categories', undefined, 3600);
    return (Array.isArray(raw) ? raw : [])
      .filter((c) => c.active !== false)
      .map(({ id, name, iconKey, description }) => ({ id, name, iconKey, description }));
  } catch {
    return [];
  }
}

export async function searchHomeServices(params: {
  categoryId?: string;
  city?: string;
  q?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  page?: number;
  pageSize?: number;
  timeoutMs?: number;
} = {}): Promise<{ items: HomeService[]; totalElements: number; totalPages: number; page: number; hasNext: boolean }> {
  const page = Math.max(params.page ?? 1, 1);
  const hasPoint = typeof params.lat === 'number' && typeof params.lng === 'number';
  const raw = await apiGet<RawPage<RawService>>(
    '/v1/home-services',
    {
      categoryId: params.categoryId,
      city: params.city,
      q: params.q,
      latitude: hasPoint ? params.lat : undefined,
      longitude: hasPoint ? params.lng : undefined,
      radiusKm: hasPoint && params.radiusKm !== undefined ? params.radiusKm : undefined,
      pageNumber: page - 1,
      pageSize: params.pageSize ?? 12,
    },
    hasPoint ? false : 120,
    params.timeoutMs,
  );
  const items = (raw.content ?? []).map(mapService);
  return {
    items,
    page,
    totalElements: raw.totalElements ?? items.length,
    totalPages: raw.totalPages ?? 1,
    hasNext: Boolean(raw.hasNext),
  };
}

export async function getHomeService(id: string, lat?: number, lng?: number): Promise<HomeService | null> {
  const hasPoint = typeof lat === 'number' && typeof lng === 'number';
  try {
    const raw = await apiGet<RawService>(
      `/v1/home-services/${encodeURIComponent(id)}`,
      { latitude: hasPoint ? lat : undefined, longitude: hasPoint ? lng : undefined },
      hasPoint ? false : 300,
    );
    return raw?.id ? mapService(raw) : null;
  } catch {
    return null;
  }
}

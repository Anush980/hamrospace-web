import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/server/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/account', '/bookings', '/host', '/api', '/login', '/signup', '/verify-email', '/reset-password', '/forgot-password'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

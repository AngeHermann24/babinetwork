import 'server-only';
import { getPrisma } from '@/lib/prisma';

/** Lit les contenus éditables en base ; retourne {} si la base est indisponible. */
export async function getSiteContent(keys: readonly string[]): Promise<Record<string, string>> {
  const prisma = getPrisma();
  if (!prisma) return {};
  const rows = await prisma.siteContent.findMany({ where: { key: { in: [...keys] } } }).catch(() => []);
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

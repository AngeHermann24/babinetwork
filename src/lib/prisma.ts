import 'server-only';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** Instance Prisma mutualisée (évite les connexions multiples en dev/hot-reload). Renvoie null sans DATABASE_URL. */
export function getPrisma(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;
  globalForPrisma.prisma ??= new PrismaClient();
  return globalForPrisma.prisma;
}

/** Type miroir d'une ligne Prisma où les champs Date deviennent des chaînes ISO. */
export type IsoDates<T> = { [K in keyof T]: T[K] extends Date ? string : T[K] };

/** Convertit les champs Date d'une ligne Prisma en chaînes ISO (alignement avec les types métier). */
export function toIsoRow<T extends object>(row: T): IsoDates<T> {
  const out = { ...row } as Record<string, unknown>;
  for (const key of Object.keys(out)) {
    if (out[key] instanceof Date) out[key] = (out[key] as Date).toISOString();
  }
  return out as IsoDates<T>;
}

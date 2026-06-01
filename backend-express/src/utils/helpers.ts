import { Request } from "express";

/** Age in whole years from a birth date, or null. Mirrors User.calculate_age(). */
export function calculateAge(birthDate: Date | null): number | null {
  if (!birthDate) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
}

/** Format a Date as YYYY-MM-DD (DRF DateField output), or null. */
export function dateOnly(d: Date | null): string | null {
  if (!d) return null;
  return d.toISOString().slice(0, 10);
}

/**
 * DRF LimitOffsetPagination response shape: { count, next, previous, results }.
 * The frontend reads `payload.results` for patients and `payload.results || payload`
 * for doctors/diseases, so every list endpoint returns this envelope.
 */
export function paginate<T>(req: Request, items: T[], defaultLimit = 50) {
  const limit = Number(req.query.limit ?? defaultLimit) || defaultLimit;
  const offset = Number(req.query.offset ?? 0) || 0;
  const count = items.length;
  const results = items.slice(offset, offset + limit);

  const base = `${req.protocol}://${req.get("host")}${req.baseUrl}${req.path}`;
  const buildUrl = (o: number) => {
    const params = new URLSearchParams(req.query as Record<string, string>);
    params.set("limit", String(limit));
    params.set("offset", String(o));
    return `${base}?${params.toString()}`;
  };

  return {
    count,
    next: offset + limit < count ? buildUrl(offset + limit) : null,
    previous: offset - limit >= 0 ? buildUrl(Math.max(offset - limit, 0)) : null,
    results,
  };
}

/** Case-insensitive "contains" match across several fields (DRF SearchFilter). */
export function matchesSearch(search: string, fields: (string | null | undefined)[]): boolean {
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => (f ?? "").toLowerCase().includes(q));
}

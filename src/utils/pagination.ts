import type { PaginationOptions } from "../types";

export function buildPagination(
  query: { page?: number; limit?: number; sort?: string },
  allowedSortFields: readonly string[],
  defaultSort: Record<string, 1 | -1> = { createdAt: -1 },
): PaginationOptions {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));

  const sort: Record<string, 1 | -1> = {};
  for (const raw of (query.sort ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)) {
    const desc = raw.startsWith("-");
    const field = desc ? raw.slice(1) : raw;
    if (allowedSortFields.includes(field)) sort[field] = desc ? -1 : 1;
  }

  return { page, limit, sort: Object.keys(sort).length ? sort : defaultSort };
}

/** Escapes user text before using it inside a RegExp (prevents ReDoS / injection). */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

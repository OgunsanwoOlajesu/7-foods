import { redis } from "./redis";

export async function getCached(key: string): Promise<any | null> {
  if (!redis) return null;
  try {
    const text = await redis.get(key);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export async function setCached(
  key: string,
  value: unknown,
  seconds: number,
): Promise<void> {
  if (!redis) return;
  try {
    await redis.set(key, JSON.stringify(value), "EX", seconds);
  } catch {}
}

export async function removeCached(key: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.del(key);
  } catch (error) {}
}

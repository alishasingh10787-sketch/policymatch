/** Simple in-memory daily AI quota per user (resets at UTC midnight). */

type Bucket = { day: string; count: number };

const usage = new Map<string, Bucket>();

function utcDay() {
  return new Date().toISOString().slice(0, 10);
}

export function canUseAi(userId: string, limit: number): boolean {
  if (limit <= 0) return false;
  const day = utcDay();
  const bucket = usage.get(userId);
  if (!bucket || bucket.day !== day) return true;
  return bucket.count < limit;
}

export function recordAiUse(userId: string): void {
  const day = utcDay();
  const bucket = usage.get(userId);
  if (!bucket || bucket.day !== day) {
    usage.set(userId, { day, count: 1 });
    return;
  }
  bucket.count += 1;
}

export function remainingAiUses(userId: string, limit: number): number {
  const day = utcDay();
  const bucket = usage.get(userId);
  if (!bucket || bucket.day !== day) return limit;
  return Math.max(0, limit - bucket.count);
}

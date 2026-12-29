import "server-only";

type RateLimitOptions = {
  key: string;
  windowMs: number;
  maxRequests: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitStore = Map<string, RateLimitEntry>;

declare global {
  var __humorHubRateLimitStore: RateLimitStore | undefined;
  var __humorHubRateLimitCleanupAt: number | undefined;
}

const rateLimitStore =
  globalThis.__humorHubRateLimitStore ??
  (globalThis.__humorHubRateLimitStore = new Map());

function getClientIp(request: Pick<Request, "headers">): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",", 1)[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const cloudflareIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) return cloudflareIp;

  return "unknown";
}

export function hasTrustedOrigin(
  request: Pick<Request, "headers"> & { nextUrl: { origin: string } },
): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

export function checkRateLimit(
  request: Pick<Request, "headers">,
  { key, windowMs, maxRequests }: RateLimitOptions,
) {
  const now = Date.now();

  if ((globalThis.__humorHubRateLimitCleanupAt ?? 0) <= now) {
    for (const [storedKey, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) rateLimitStore.delete(storedKey);
    }
    globalThis.__humorHubRateLimitCleanupAt = now + 60_000;
  }

  const clientKey = `${key}:${getClientIp(request)}`;
  const existing = rateLimitStore.get(clientKey);

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(clientKey, { count: 1, resetAt: now + windowMs });
  } else if (existing.count >= maxRequests) {
    return { allowed: false, retryAfterMs: existing.resetAt - now } as const;
  } else {
    existing.count += 1;
  }

  return { allowed: true } as const;
}

export const dynamic = "force-dynamic";

const UPSTREAM_URL = process.env.KALSHI_TWR_URL ?? "https://status.55th.trading/kalshi.json";

type KalshiPayload = {
  twr: number;
  points: number[];
  since?: string;
};

let cached: { body: string; at: number } | null = null;
const MEMORY_TTL_MS = 60_000;

function isValidPayload(value: unknown): value is KalshiPayload {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;
  if (typeof obj.twr !== "number" || !Number.isFinite(obj.twr)) return false;
  if (!Array.isArray(obj.points) || obj.points.length < 2) return false;
  if (!obj.points.every((p) => typeof p === "number" && Number.isFinite(p))) return false;
  if (obj.since !== undefined && typeof obj.since !== "string") return false;
  return true;
}

export async function GET() {
  const now = Date.now();
  if (cached && now - cached.at < MEMORY_TTL_MS) {
    return new Response(cached.body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      },
    });
  }

  try {
    const res = await fetch(UPSTREAM_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const data: unknown = await res.json();
    if (!isValidPayload(data)) throw new Error("invalid kalshi payload");

    const sanitized: KalshiPayload = {
      twr: Math.round(data.twr),
      points: data.points,
      ...(data.since ? { since: data.since } : {}),
    };
    const body = JSON.stringify(sanitized);
    cached = { body, at: now };

    return new Response(body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch {
    if (cached) {
      return new Response(cached.body, {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
        },
      });
    }
    return new Response(JSON.stringify({ error: "unavailable" }), {
      status: 502,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  }
}

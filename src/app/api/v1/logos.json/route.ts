import { logos } from "@/lib/logos";
import { site } from "@/lib/site";

export const dynamic = "force-static";

function absolute<T>(asset: T): T {
  if (typeof asset === "string") return `${site.url}${asset}` as T;
  if (asset && typeof asset === "object") {
    return Object.fromEntries(Object.entries(asset).map(([k, v]) => [k, `${site.url}${v}`])) as T;
  }
  return asset;
}

export function GET() {
  return Response.json(
    logos.map((l) => ({
      ...l,
      route: absolute(l.route),
      ...(l.wordmark ? { wordmark: absolute(l.wordmark) } : {}),
      ...(l.history
        ? { history: l.history.map((v) => ({ ...v, route: absolute(v.route), ...(v.wordmark ? { wordmark: absolute(v.wordmark) } : {}) })) }
        : {}),
    })),
  );
}

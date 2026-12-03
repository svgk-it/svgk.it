import { getCategories } from "@/lib/logos";

export const dynamic = "force-static";

export function GET() {
  return Response.json(getCategories());
}

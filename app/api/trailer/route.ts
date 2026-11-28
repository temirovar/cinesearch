import type { NextRequest } from "next/server";

import { badRequest, localeFrom, rateLimit, respond } from "@/lib/api-response";
import { loadTrailer } from "@/lib/queries";
import { parseId, parseMediaType } from "@/lib/validators";

/** GET /api/trailer?type=movie|tv&id=27205&locale=en — the best YouTube trailer, or `{ video: null }`. */
export async function GET(request: NextRequest) {
  const limited = await rateLimit(request, "media");
  if (limited) return limited;

  const params = request.nextUrl.searchParams;
  const type = parseMediaType(params.get("type"));
  const id = parseId(params.get("id"));
  if (!type || !id) return badRequest("Expected `type` (movie|tv) and a numeric `id`.");
  return respond(await loadTrailer(type, id, localeFrom(params)), 3600);
}

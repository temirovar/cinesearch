import type { NextRequest } from "next/server";

import { badRequest, localeFrom, rateLimit, respond } from "@/lib/api-response";
import { loadSeason } from "@/lib/queries";
import { parseId, parseInteger } from "@/lib/validators";

/** GET /api/season?tvId=1396&season=1&locale=en — episodes of one season. */
export async function GET(request: NextRequest) {
  const limited = await rateLimit(request, "media");
  if (limited) return limited;

  const params = request.nextUrl.searchParams;
  const tvId = parseId(params.get("tvId"));
  const season = parseInteger(params.get("season"), 0, 500);
  if (!tvId || season === null)
    return badRequest("Expected a numeric `tvId` and `season`.");
  return respond(await loadSeason(tvId, season, localeFrom(params)), 3600);
}

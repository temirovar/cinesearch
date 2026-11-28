import type { NextRequest } from "next/server";

import { localeFrom, rateLimit, respond } from "@/lib/api-response";
import { loadDiscover } from "@/lib/queries";
import { getToday } from "@/lib/tmdb";
import { parseDiscoverFilters, parsePage } from "@/lib/validators";

/**
 * GET /api/discover?type=movie|tv&genres=28,12&keywords=818&from=2000&to=2020&rmin=6
 *   &rmax=9&tmin=60&tmax=180&lang=en&region=US&sort=popularity&release=any&page=1&locale=en
 *
 * `lang` is the titles' original-language filter; `locale` is the UI language.
 */
export async function GET(request: NextRequest) {
  const limited = await rateLimit(request, "discover");
  if (limited) return limited;

  const params = request.nextUrl.searchParams;
  const currentYear = Number((await getToday()).slice(0, 4));
  const filters = parseDiscoverFilters(params, currentYear);
  const page = parsePage(params.get("page"));
  return respond(await loadDiscover(filters, page, localeFrom(params)));
}

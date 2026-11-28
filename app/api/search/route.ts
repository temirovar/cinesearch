import type { NextRequest } from "next/server";

import { badRequest, localeFrom, rateLimit, respond } from "@/lib/api-response";
import { loadSearch } from "@/lib/queries";
import { parsePage, parseQuery, parseSearchType } from "@/lib/validators";

/** GET /api/search?q=inception&type=multi|movie|tv|person&page=1&locale=en|ru|uz */
export async function GET(request: NextRequest) {
  const limited = await rateLimit(request, "search");
  if (limited) return limited;

  const params = request.nextUrl.searchParams;
  const query = parseQuery(params.get("q"));
  if (query.length === 0) return badRequest("Missing search query.");

  const type = parseSearchType(params.get("type"));
  const page = parsePage(params.get("page"));
  return respond(await loadSearch(type, query, page, localeFrom(params)), 300);
}

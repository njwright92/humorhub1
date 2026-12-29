import { NextResponse } from "next/server";
import { getEventsForTab } from "@/app/lib/data/events";
import { parseNativeDateInput } from "@/app/lib/date-input";
import { filterEvents, toMapEvent } from "@/app/lib/event-filters";

export const runtime = "nodejs";

export async function GET(request: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city")?.trim() ?? "";
    const events = city ? await getEventsForTab(searchParams.get("tab")) : [];
    const date =
      parseNativeDateInput(searchParams.get("date") ?? "") ?? new Date();
    const mapOnly = searchParams.get("view") === "map";
    const filters = filterEvents(events, { city, date, mapOnly });
    const body = mapOnly
      ? { ...filters, allCityEvents: filters.allCityEvents.map(toMapEvent) }
      : filters;

    return NextResponse.json(body, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=1800",
      },
    });
  } catch {
    return NextResponse.json(
      {
        baseEvents: [],
        recurringEvents: [],
        oneTimeEvents: [],
        allCityEvents: [],
      },
      { status: 500 },
    );
  }
}

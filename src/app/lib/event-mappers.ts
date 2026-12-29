import type { Event, EventData, GoogleTimestamp } from "./types";
import { DAY_MAP, SPOKANE_COMEDY_CLUB } from "./constants";
import {
  extractCityFromLocation,
  parseEventDate,
  parseTimestampToMs,
} from "./utils";
import { sanitizeHtml } from "./sanitizeHtml";

type MapOptions = {
  includeDerivedDates: boolean;
};

const DEFAULT_OPTIONS: MapOptions = {
  includeDerivedDates: false,
};

function toString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function toBoolean(value: unknown): boolean {
  if (value === true) return true;
  if (value === false) return false;
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === 1) return true;
  if (value === 0) return false;
  return false;
}

export function buildEventFromData(
  id: string,
  data: EventData,
  options: MapOptions = DEFAULT_OPTIONS,
): Event {
  const name = toString(data.name);
  const location = toString(data.location);
  const date = toString(data.date);
  const details = toString(data.details);
  const isRecurring = toBoolean(data.isRecurring);

  const locationLower = location.toLowerCase();
  const isSpokaneClub = location.includes(SPOKANE_COMEDY_CLUB);
  const normalizedCity = extractCityFromLocation(location);

  let recurringDow: number | null = null;
  let dateMs: number | null = null;

  if (options.includeDerivedDates) {
    if (isRecurring && date) {
      recurringDow = DAY_MAP[date] ?? null;
    }

    if (!isRecurring && date) {
      dateMs = parseEventDate(date)?.getTime() ?? null;
    }
  }

  const googleTimestamp = data.googleTimestamp as GoogleTimestamp;

  return {
    id,
    name,
    location,
    date,
    lat: toNumber(data.lat),
    lng: toNumber(data.lng),
    details,
    sanitizedDetails: sanitizeHtml(details),
    isRecurring,
    isFestival: toBoolean(data.isFestival ?? data.festival),
    isMusic: toBoolean(data.isMusic),
    numericTimestamp: parseTimestampToMs(googleTimestamp),
    googleTimestamp,
    locationLower,
    normalizedCity,
    isSpokaneClub,
    recurringDow,
    dateMs,
  };
}

import type { Event, EventData, GoogleTimestamp } from "./types";
import { DAY_MAP, SPOKANE_COMEDY_CLUB } from "./constants";
import {
  extractCityFromLocation,
  parseEventDate,
  parseTimestampToMs,
} from "./utils";
import { sanitizeHtml } from "./sanitizeHtml";

function toString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function toBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === 1;
}

export function buildEventFromData(id: string, data: EventData): Event {
  const name = toString(data.name);
  const location = toString(data.location);
  const date = toString(data.date);
  const details = toString(data.details);
  const isRecurring = toBoolean(data.isRecurring);

  const locationLower = location.toLowerCase();
  const isSpokaneClub = location.includes(SPOKANE_COMEDY_CLUB);
  const normalizedCity = extractCityFromLocation(location);

  const recurringDow = isRecurring && date ? (DAY_MAP[date] ?? null) : null;
  const dateMs = isRecurring ? null : (parseEventDate(date)?.getTime() ?? null);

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

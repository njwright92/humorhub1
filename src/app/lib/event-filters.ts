import type { Event, MapEvent, MicFinderFilterResult } from "./types";

const ALL_CITIES_LABEL = "all cities";

export function filterEvents(
  events: readonly Event[],
  params: { city: string; date: Date; mapOnly: boolean },
): MicFinderFilterResult {
  const result: MicFinderFilterResult = {
    baseEvents: [],
    recurringEvents: [],
    oneTimeEvents: [],
    allCityEvents: [],
  };
  const city = params.city.toLowerCase();
  if (!city) return result;

  const allCities = city === ALL_CITIES_LABEL;
  const date = new Date(params.date);
  const selectedDow = date.getDay();
  const dateMs = date.setHours(0, 0, 0, 0);

  // A specific city lists every date, while All Cities lists just the chosen day.
  for (const event of events) {
    if (!allCities && !event.locationLower.includes(city)) continue;
    const matchesDay = event.isRecurring
      ? event.recurringDow === selectedDow
      : event.dateMs === dateMs;

    if (allCities) {
      if (matchesDay) result.allCityEvents.push(event);
      continue;
    }

    result.allCityEvents.push(event);
    if (!matchesDay || params.mapOnly) continue;
    if (event.isRecurring) result.recurringEvents.push(event);
    else result.oneTimeEvents.push(event);
  }
  return result;
}

export function toMapEvent(event: Event): MapEvent {
  const { id, name, location, date, lat, lng, details, isFestival, isMusic } =
    event;
  return {
    id,
    name,
    location,
    date,
    lat,
    lng,
    details: details.slice(0, 120),
    isFestival,
    isMusic,
  };
}

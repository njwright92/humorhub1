import "server-only";

import { unstable_cache } from "next/cache";
import type { CityCoordinates, Event, EventsByTab } from "../types";
import { buildEventFromData } from "../event-mappers";
import { COLLECTIONS, FEATURED_CITY, EVENT_CATEGORIES } from "../constants";

export async function getEventsForTab(tab: string | null): Promise<Event[]> {
  const category =
    EVENT_CATEGORIES.find((name) => name === tab) ?? EVENT_CATEGORIES[0];
  const { eventsByTab } = await getCachedEvents();
  return eventsByTab[category];
}

function compareEvents(a: Event, b: Event) {
  if (a.isSpokaneClub !== b.isSpokaneClub) return a.isSpokaneClub ? -1 : 1;
  return (b.numericTimestamp || 0) - (a.numericTimestamp || 0);
}

const getCachedEvents = unstable_cache(
  async (): Promise<{ eventsByTab: EventsByTab }> => {
    try {
      const { getServerDb } = await import("../firestore");
      const eventsSnap = await getServerDb()
        .collection(COLLECTIONS.userEvents)
        .select(
          "name",
          "location",
          "date",
          "lat",
          "lng",
          "details",
          "isRecurring",
          "festival",
          "isMusic",
          "googleTimestamp",
        )
        .get();

      const eventsByTab: EventsByTab = { Mics: [], Festivals: [], Other: [] };
      for (const doc of eventsSnap.docs) {
        const data = doc.data();
        if (!data.name || !data.location) continue;
        const event = buildEventFromData(doc.id, data);
        if (event.isFestival) eventsByTab.Festivals.push(event);
        else if (event.isMusic) eventsByTab.Other.push(event);
        else eventsByTab.Mics.push(event);
      }

      for (const tab of EVENT_CATEGORIES) eventsByTab[tab].sort(compareEvents);
      return { eventsByTab };
    } catch {
      return { eventsByTab: { Mics: [], Festivals: [], Other: [] } };
    }
  },
  ["mic-finder-events"],
  { revalidate: 300 },
);

export const getCachedCities = unstable_cache(
  async () => {
    try {
      const { getServerDb } = await import("../firestore");
      const citiesSnap = await getServerDb()
        .collection(COLLECTIONS.cities)
        .select("city", "coordinates")
        .get();

      const cityCoordinates: CityCoordinates = {};
      const cities: string[] = [];

      for (const doc of citiesSnap.docs) {
        const { city, coordinates } = doc.data();
        if (
          typeof city === "string" &&
          city.trim().length > 0 &&
          Number.isFinite(coordinates?.lat) &&
          Number.isFinite(coordinates?.lng)
        ) {
          cityCoordinates[city] = coordinates;
          cities.push(city);
        }
      }

      cities.sort((a, b) => {
        if (a === FEATURED_CITY) return -1;
        if (b === FEATURED_CITY) return 1;
        return a.localeCompare(b);
      });

      return { cityCoordinates, cities };
    } catch {
      return { cityCoordinates: {}, cities: [] };
    }
  },
  ["mic-finder-cities"],
  { revalidate: 3600 },
);

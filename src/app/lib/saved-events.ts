import { SAVED_EVENT_ALLOWED_FIELDS } from "./constants";
import { extractCityFromLocation } from "./utils";
import type { EventData, SavedEvent } from "./types";

type SavedEventDoc = {
  id: string;
  data: () => EventData;
};

// Exclude derived display fields from the request and enforce the same list on the server.
export function pickSavedEventFields(data: EventData): EventData {
  const fields: EventData = {};
  for (const field of SAVED_EVENT_ALLOWED_FIELDS) {
    const value = data[field];
    if (value != null) fields[field] = value;
  }
  return fields;
}

export function mapSavedEventDocs(docs: SavedEventDoc[]): SavedEvent[] {
  return docs.map((doc) => {
    const data = doc.data();
    const location = typeof data.location === "string" ? data.location : "";
    return {
      id:
        typeof data.eventId === "string" && data.eventId
          ? data.eventId
          : doc.id,
      name: typeof data.name === "string" ? data.name : "",
      location,
      date: typeof data.date === "string" ? data.date : "",
      normalizedCity: extractCityFromLocation(location),
    };
  });
}

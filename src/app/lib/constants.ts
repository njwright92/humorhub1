export const DAY_MAP: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

export const COLLECTIONS = {
  savedEvents: "savedEvents",
  userEvents: "userEvents",
  cities: "cities",
  users: "users",
  events: "events",
  eventsManualReview: "events_manual_review",
} as const;

export const FEATURED_CITY = "Spokane WA";
export const SPOKANE_COMEDY_CLUB = "Spokane Comedy Club";

export const NEWS_API_DEFAULTS = {
  locale: "us,ca",
  language: "en",
  limit: "10",
} as const;

export const GEOCODE_API_URL =
  "https://maps.googleapis.com/maps/api/geocode/json";

export const SAVED_EVENT_FIELDS = [
  "eventId",
  "name",
  "location",
  "date",
] as const;

export const SAVED_EVENT_ALLOWED_FIELDS = [
  "name",
  "location",
  "normalizedCity",
  "date",
  "lat",
  "lng",
  "details",
  "isRecurring",
  "isFestival",
  "isMusic",
  "googleTimestamp",
] as const;

export const DEFAULT_US_CENTER = { lat: 39.8283, lng: -98.5795 };
export const DEFAULT_ZOOM = 4;
export const CITY_ZOOM = 12;

export const EVENT_CATEGORIES = ["Mics", "Festivals", "Other"] as const;

export const NEWS_CATEGORIES = ["top_stories", "all_news"] as const;

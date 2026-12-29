"use client";

import { useEffect, useState } from "react";

const CITIES_CACHE_KEY = "hh_cities";
let pending: Promise<string[]> | undefined;

function readCachedCities(): string[] {
  try {
    const raw = sessionStorage.getItem(CITIES_CACHE_KEY);
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (
      Array.isArray(value) &&
      value.every((city) => typeof city === "string")
    ) {
      return value;
    }
  } catch {
    // Storage may be disabled or contain an older value.
  }
  return [];
}

async function fetchCities(): Promise<string[]> {
  const response = await fetch("/api/cities");
  if (!response.ok) throw new Error("Failed to load cities");
  const { cities } = (await response.json()) as { cities?: unknown };
  if (!Array.isArray(cities)) throw new Error("Invalid city list");
  return cities.filter((city): city is string => typeof city === "string");
}

// Search can use the session copy. Mic Finder also refreshes it on entry.
export function useCities({ enabled = true, refresh = true } = {}) {
  const [cities, setCities] = useState<string[]>([]);
  const shouldLoad = enabled && (refresh || cities.length === 0);

  useEffect(() => {
    if (!shouldLoad) return;
    const cached = readCachedCities();
    if (cached.length) {
      setCities(cached);
      if (!refresh) return;
    }

    let active = true;
    pending ??= fetchCities().finally(() => {
      pending = undefined;
    });
    void pending
      .then((next) => {
        if (!active) return;
        if (
          cached.length &&
          cached.length === next.length &&
          cached.every((city, index) => city === next[index])
        ) {
          return;
        }
        setCities(next);
        if (refresh || next.length) {
          sessionStorage.setItem(CITIES_CACHE_KEY, JSON.stringify(next));
        }
      })
      .catch(() => {
        // Keep the current list on network or storage errors.
      });
    return () => {
      active = false;
    };
  }, [shouldLoad, refresh]);

  return cities;
}

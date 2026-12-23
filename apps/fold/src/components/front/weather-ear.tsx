import { withBase } from "@/lib/base-path";
import { useEffect, useState } from "react";
import type { Forecast } from "./forecast";

// The forecast is asked for once per visit and kept for twenty minutes in the tab (bundle `$e`).
const CACHE_KEY = "fold-weather";
const FRESH_FOR_MS = 20 * 60 * 1000;

let asked: Promise<Forecast | null> | null = null;

function isForecast(value: unknown): value is Forecast {
  const f = value as Forecast | null;
  return typeof f?.degrees === "string" && typeof f?.line === "string";
}

async function askForForecast(): Promise<Forecast | null> {
  try {
    const kept = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null") as {
      at: number;
      forecast: Forecast;
    } | null;
    if (kept && Date.now() - kept.at < FRESH_FOR_MS) return kept.forecast;
  } catch {}
  try {
    const response = await fetch(withBase("/api/weather"), { headers: { Accept: "application/json" } });
    // Read the body even when there is no forecast, so the response is not left open.
    const forecast: unknown = await response.json();
    if (!response.ok || !isForecast(forecast)) return null;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), forecast }));
    } catch {}
    return forecast;
  } catch {
    return null;
  }
}

/** The forecast for where the reader is, or null if none reached the press. Asked for only once. */
export function forecast(): Promise<Forecast | null> {
  return (asked ??= askForForecast());
}

// As the original, ask as soon as the script arrives rather than when the ear is drawn.
if (typeof window !== "undefined") void forecast();

/** The weather ear beside the masthead (bundle `et`). Placeholder text until the forecast arrives. */
export function WeatherEar() {
  // undefined: still on its way. null: none came.
  const [today, setToday] = useState<Forecast | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    forecast().then((f) => live && setToday(f));
    return () => {
      live = false;
    };
  }, []);

  const line =
    today === undefined
      ? "The forecast is on its way."
      : today === null
        ? "No forecast reached the press."
        : today.place
          ? `${today.place}. ${today.line}`
          : today.line;

  return (
    <div className="ear" data-ear="weather">
      <span className="label">Weather</span>
      {/* Filled in for where the reader is (forecast.ts serves /api/weather). */}
      <span className="numeral" data-weather-degrees="">
        {today ? today.degrees : "°"}
      </span>
      <span className="agate" data-weather-line="">
        {line}
      </span>
    </div>
  );
}

// The forecast in the weather ear: for where the reader is, from Open-Meteo. Served at /api/weather
// with the shape the original's worker answers with: { place, degrees, line }.
//
// The original worker locates the reader from the request (Cloudflare's IP geolocation). Here the
// location comes from the visitor-location headers a host adds: Vercel's x-vercel-ip-* or
// Cloudflare's cf-ip* (the "Add visitor location headers" managed transform). Without them, as on
// localhost, there is no forecast and the ear says so.

export type Forecast = {
  place?: string;
  degrees: string;
  line: string;
};

type Location = { latitude: number; longitude: number; place?: string };

type OpenMeteo = {
  current: { time: string; temperature_2m: number; weather_code: number };
  hourly: { time: string[]; weather_code: number[] };
};

const LOOK_AHEAD_HOURS = 12;

function header(request: Request, ...names: string[]): string | undefined {
  for (const name of names) {
    const value = request.headers.get(name);
    if (value) return value;
  }
  return undefined;
}

function locate(request: Request): Location | null {
  const latitude = Number(header(request, "x-vercel-ip-latitude", "cf-iplatitude"));
  const longitude = Number(header(request, "x-vercel-ip-longitude", "cf-iplongitude"));
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude === 0 && longitude === 0) return null;
  const city = header(request, "x-vercel-ip-city", "cf-ipcity");
  let place: string | undefined;
  try {
    place = city ? decodeURIComponent(city) : undefined;
  } catch {
    place = city;
  }
  return { latitude, longitude, place };
}

// WMO weather codes, as Open-Meteo gives them, in the paper's words.
function describe(code: number): string {
  if (code === 0) return "Clear";
  if (code === 1) return "Mostly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code === 51) return "Light drizzle";
  if (code === 53 || code === 55) return "Drizzle";
  if (code === 56 || code === 57) return "Freezing drizzle";
  if (code === 61 || code === 80) return "Light rain";
  if (code === 63 || code === 81) return "Rain";
  if (code === 65 || code === 82) return "Heavy rain";
  if (code === 66 || code === 67) return "Freezing rain";
  if (code === 71 || code === 85) return "Light snow";
  if (code === 73 || code === 77) return "Snow";
  if (code === 75 || code === 86) return "Heavy snow";
  if (code >= 95) return "Thunderstorms";
  return "Unsettled";
}

// Anything wetter than a light drizzle counts as weather to stay in for.
const isWet = (code: number) => code > 51;
const isSnow = (code: number) => (code >= 71 && code <= 77) || code === 85 || code === 86;

function partOfDay(hour: number): string {
  if (hour >= 5 && hour < 12) return "the morning";
  if (hour >= 12 && hour < 18) return "the afternoon";
  if (hour >= 18 && hour < 22) return "the evening";
  return "tonight";
}

function outlook({ current, hourly }: OpenMeteo): string {
  const nowWet = isWet(current.weather_code);
  const from = hourly.time.findIndex((t) => t > current.time);
  if (from < 0) return nowWet ? "Wet until late." : "Staying dry.";
  for (let i = from; i < Math.min(hourly.time.length, from + LOOK_AHEAD_HOURS); i += 1) {
    const code = hourly.weather_code[i];
    if (isWet(code) === nowWet) continue;
    const when = partOfDay(Number(hourly.time[i].slice(11, 13)));
    const by = when === "tonight" ? "tonight" : `by ${when}`;
    if (nowWet) return `Dry ${by}.`;
    if (code >= 95) return `Storms ${by}.`;
    return `${isSnow(code) ? "Snow" : "Rain"} ${by}.`;
  }
  return nowWet ? "Wet until late." : "Staying dry.";
}

async function forecastFor({ latitude, longitude, place }: Location): Promise<Forecast | null> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: latitude.toFixed(2),
    longitude: longitude.toFixed(2),
    current: "temperature_2m,weather_code",
    hourly: "weather_code",
    forecast_days: "2",
    timezone: "auto",
  }).toString();
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) return null;
  const data = (await response.json()) as OpenMeteo;
  if (typeof data.current?.temperature_2m !== "number") return null;
  return {
    place,
    degrees: `${Math.round(data.current.temperature_2m)}°`,
    line: `${describe(data.current.weather_code)}. ${outlook(data)}`,
  };
}

/** GET /api/weather. Wire with `export { getWeather as GET } from "@/components/front/forecast"`. */
export async function getWeather(request: Request): Promise<Response> {
  const where = locate(request);
  const forecast = where ? await forecastFor(where).catch(() => null) : null;
  if (!forecast) {
    return Response.json({ error: "No forecast" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json(forecast, { headers: { "Cache-Control": "private, max-age=600" } });
}

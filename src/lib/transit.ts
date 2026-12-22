/** Zugriff auf Transitous (MOTIS) und die Berechnungen des Fahrplans. Nur im Browser aufrufen. */

export const API = "https://api.transitous.org/api/";
/** Ohne zweiten Ort bevorzugt die Adresssuche Treffer rund um Saarbrücken. */
export const DEFAULT_CENTER = "49.234,6.995";

export interface Place {
  label: string;
  lat: number;
  lon: number;
}

export type PlaceKind = "stop" | "place" | "address";

export interface Suggestion extends Place {
  kind: PlaceKind;
  houseNumber: string;
}

export interface GeocodeMatch {
  type: string;
  name: string;
  lat: number;
  lon: number;
  zip?: string;
  houseNumber?: string;
  areas?: { name: string; adminLevel?: number; default?: boolean }[];
}

export interface LegPlace {
  name: string;
  lat: number;
  lon: number;
  track?: string;
  stopId?: string;
}

export interface Leg {
  mode: string;
  from: LegPlace;
  to: LegPlace;
  duration: number;
  startTime: string;
  endTime: string;
  scheduledStartTime?: string;
  realTime?: boolean;
  cancelled?: boolean;
  distance?: number;
  headsign?: string;
  displayName?: string;
  routeShortName?: string;
  routeColor?: string;
  routeTextColor?: string;
  tripId?: string;
  legGeometry?: { points?: string; precision?: number };
}

export interface Itinerary {
  duration: number;
  startTime: string;
  endTime: string;
  transfers: number;
  legs: Leg[];
}

export interface PlanResponse {
  itineraries: Itinerary[];
  direct?: Itinerary[];
  nextPageCursor?: string;
}

export interface NearStop {
  name: string;
  stopId: string;
  lat: number;
  lon: number;
  /** Luftlinie in Metern */
  d: number;
}

export interface StopTime {
  place: { departure?: string; scheduledDeparture?: string };
  mode: string;
  headsign?: string;
  displayName?: string;
  routeShortName?: string;
  routeColor?: string;
  routeTextColor?: string;
  realTime?: boolean;
  cancelled?: boolean;
}

export type Problem =
  | { k: "offline" }
  | { k: "busy" }
  | { k: "http"; status: number }
  | { k: "other" }
  | { k: "needFrom" }
  | { k: "needTo" }
  | { k: "needTime" }
  | { k: "notFound"; text: string };

export class Fail extends Error {
  problem: Problem;
  constructor(problem: Problem) {
    super(problem.k);
    this.problem = problem;
  }
}

export const toProblem = (e: unknown): Problem => (e instanceof Fail ? e.problem : { k: "other" });

type Params = Record<string, string | number | boolean>;

async function api<T>(path: string, params: Params): Promise<T> {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) q.set(k, String(v));
  let r: Response;
  try {
    // Transitous verlangt den Referer, deshalb nie "no-referrer".
    r = await fetch(`${API}${path}?${q.toString()}`, {
      referrerPolicy: "strict-origin-when-cross-origin",
    });
  } catch {
    throw new Fail({ k: "offline" });
  }
  if (!r.ok) throw new Fail(r.status === 429 ? { k: "busy" } : { k: "http", status: r.status });
  return (await r.json()) as T;
}

/* ---------- Adresssuche ---------- */

const normNo = (s: string) => s.toLowerCase().replace(/\s+/g, "");

/** Hausnummer aus dem eingegebenen Text, z. B. "4" oder "12a". Postleitzahlen zählen nicht. */
export function houseNumberOf(text: string): string {
  const m = /(?:^|[\s,])(\d{1,4}(?:\s?[a-zA-Z])?)(?=$|[\s,])/.exec(text);
  return m?.[1] ? normNo(m[1]) : "";
}

export function toSuggestion(g: GeocodeMatch): Suggestion {
  const a = g.areas ?? [];
  const city = (a.find((x) => x.default) ?? a.find((x) => x.adminLevel === 8))?.name ?? "";
  const stop = g.type === "STOP";
  const tail = [g.zip, city].filter(Boolean).join(" ");
  return {
    label: stop ? g.name : [g.name, tail].filter(Boolean).join(", "),
    kind: stop ? "stop" : g.type === "PLACE" ? "place" : "address",
    houseNumber: normNo(g.houseNumber ?? ""),
    lat: g.lat,
    lon: g.lon,
  };
}

/** Trifft der Vorschlag genau die eingegebene Hausnummer? */
export const matchesHouseNumber = (s: Suggestion, want: string) =>
  want !== "" && s.kind === "address" && s.houseNumber === want;

/** Treffer mit genau der eingegebenen Hausnummer stehen vor Haltestellen und ähnlichen Nummern. */
export function rankGeocode(raw: GeocodeMatch[], text: string): Suggestion[] {
  const want = houseNumberOf(text);
  const seen = new Set<string>();
  const list = raw.map(toSuggestion).filter((p) => {
    if (seen.has(p.label)) return false;
    seen.add(p.label);
    return true;
  });
  if (!want) return list;
  return [
    ...list.filter((p) => matchesHouseNumber(p, want)),
    ...list.filter((p) => !matchesHouseNumber(p, want)),
  ];
}

export async function geocode(text: string, bias: Place | null): Promise<Suggestion[]> {
  const raw = await api<GeocodeMatch[]>("v1/geocode", {
    text,
    language: "de",
    place: bias ? `${bias.lat},${bias.lon}` : DEFAULT_CENTER,
    placeBias: 5,
  });
  return rankGeocode(raw, text).slice(0, 6);
}

/* ---------- Verbindungen ---------- */

export interface PlanQuery {
  from: Place;
  to: Place;
  time: Date;
  arriveBy: boolean;
  /** Fußweg je Seite in Minuten */
  walkMinutes: number;
}

export function plan(q: PlanQuery, pageCursor?: string | null): Promise<PlanResponse> {
  const w = q.walkMinutes * 60;
  const p: Params = {
    fromPlace: `${q.from.lat},${q.from.lon}`,
    toPlace: `${q.to.lat},${q.to.lon}`,
    time: q.time.toISOString(),
    arriveBy: q.arriveBy,
    numItineraries: 8,
    directModes: "WALK",
    maxDirectTime: 3600,
    maxPreTransitTime: w,
    maxPostTransitTime: w,
    language: "de",
  };
  if (pageCursor) p["pageCursor"] = pageCursor;
  return api<PlanResponse>("v5/plan", p);
}

export const isWalk = (l: Leg) => l.mode === "WALK";
export const walkSeconds = (i: Itinerary) =>
  i.legs.filter(isWalk).reduce((s, l) => s + l.duration, 0);
export const walkMeters = (i: Itinerary) =>
  i.legs.filter(isWalk).reduce((s, l) => s + (l.distance ?? 0), 0);
export const rides = (i: Itinerary) => i.legs.filter((l) => !isWalk(l));
export const itineraryKey = (i: Itinerary) =>
  i.startTime +
  rides(i)
    .map((l) => l.tripId ?? l.displayName ?? "")
    .join();

export const WALK_FACTOR = 0.5;
export const CHANGE_MINUTES = 5;

/** Ausgewogen: Dauer in Minuten + 0,5 x Fußminuten + 5 x Umstiege. Der kleinste Wert steht oben. */
export const balancedScore = (i: Itinerary) =>
  i.duration / 60 + (walkSeconds(i) / 60) * WALK_FACTOR + i.transfers * CHANGE_MINUTES;

export const SORT_KEYS = ["mix", "fast", "walk", "chg", "time"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

const SORTERS: Record<SortKey, (i: Itinerary) => number> = {
  mix: balancedScore,
  fast: (i) => i.duration,
  walk: walkMeters,
  chg: (i) => i.transfers * 1e6 + i.duration,
  time: (i) => new Date(i.startTime).getTime(),
};

export function sortItineraries(list: Itinerary[], key: SortKey): Itinerary[] {
  const f = SORTERS[key];
  return [...list].sort(
    (x, y) => f(x) - f(y) || new Date(x.startTime).getTime() - new Date(y.startTime).getTime(),
  );
}

/** Neue Verbindungen anhängen, ohne Fahrten doppelt zu zeigen. Reine Fußwege zählen nicht. */
export function mergeItineraries(have: Itinerary[], more: Itinerary[]): Itinerary[] {
  const keys = new Set(have.map(itineraryKey));
  const out = [...have];
  for (const i of more) {
    const k = itineraryKey(i);
    if (rides(i).length && !keys.has(k)) {
      keys.add(k);
      out.push(i);
    }
  }
  return out;
}

export type RideStatus =
  | { kind: "cancelled" }
  | { kind: "unknownLine" }
  | { kind: "late"; min: number }
  | { kind: "early"; min: number }
  | { kind: "onTime" }
  | { kind: "none" };

interface Ride {
  mode: string;
  displayName?: string;
  routeShortName?: string;
  realTime?: boolean;
  cancelled?: boolean;
}

/** Zusatzfahrt: Betriebsart OTHER mit Liniennummer "?". */
export const isUnknownLine = (r: Ride) =>
  r.mode === "OTHER" && (r.displayName ?? r.routeShortName ?? "").trim() === "?";

/** Ohne Echtzeit gibt es nie "pünktlich". Verspätung und verfrühte Abfahrt werden beide gemeldet. */
export function rideStatus(r: Ride, real?: string, planned?: string): RideStatus {
  if (r.cancelled) return { kind: "cancelled" };
  if (isUnknownLine(r)) return { kind: "unknownLine" };
  if (!r.realTime || !real || !planned) return { kind: "none" };
  const d = Math.round((new Date(real).getTime() - new Date(planned).getTime()) / 6e4);
  if (d > 0) return { kind: "late", min: d };
  if (d < 0) return { kind: "early", min: -d };
  return { kind: "onTime" };
}

/* ---------- Haltestellen und Abfahrten ---------- */

export const metres = (p: { lat: number; lon: number }, q: { lat: number; lon: number }) =>
  Math.hypot(
    (p.lat - q.lat) * 111200,
    (p.lon - q.lon) * 111200 * Math.cos((p.lat * Math.PI) / 180),
  );

/** Bis zu 6 Haltestellen im Umkreis von 600 m, die nächste zuerst. */
export async function stopsAround(p: Place): Promise<NearStop[]> {
  const dy = 600 / 111200;
  const dx = dy / Math.cos((p.lat * Math.PI) / 180);
  const raw = await api<Omit<NearStop, "d">[]>("v1/map/stops", {
    min: `${p.lat - dy},${p.lon - dx}`,
    max: `${p.lat + dy},${p.lon + dx}`,
    language: "de",
  });
  const best = new Map<string, NearStop>();
  for (const s of raw) {
    const d = metres(p, s);
    const old = best.get(s.name);
    if (d <= 600 && (!old || old.d > d))
      best.set(s.name, { name: s.name, stopId: s.stopId, lat: s.lat, lon: s.lon, d });
  }
  return [...best.values()].sort((x, y) => x.d - y.d).slice(0, 6);
}

export async function stopTimes(stopId: string, time: Date): Promise<StopTime[]> {
  const r = await api<{ stopTimes?: StopTime[] }>("v5/stoptimes", {
    stopId,
    n: 10,
    time: time.toISOString(),
    language: "de",
  });
  return r.stopTimes ?? [];
}

/* ---------- Streckenverlauf ---------- */

/** Google-Polyline entschlüsseln. Ergebnis: [Länge, Breite]. */
export function decodePolyline(g: { points?: string; precision?: number }): [number, number][] {
  const f = 10 ** (g.precision ?? 6);
  const s = g.points ?? "";
  const out: [number, number][] = [];
  let i = 0;
  let y = 0;
  let x = 0;
  const rd = () => {
    let b: number;
    let sh = 0;
    let r = 0;
    do {
      b = s.charCodeAt(i++) - 63;
      r += (b & 31) * 2 ** sh;
      sh += 5;
    } while (b >= 32);
    return r % 2 ? -(r + 1) / 2 : r / 2;
  };
  while (i < s.length) {
    y += rd();
    x += rd();
    out.push([x / f, y / f]);
  }
  return out;
}

export const hexColor = (c: string | undefined, fallback: string) =>
  /^[0-9a-f]{6}$/i.test(c ?? "") ? `#${c}` : fallback;

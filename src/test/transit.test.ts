import { describe, expect, it } from "vitest";

import { DICT, arCount, fmtDuration, pickLang } from "@/lib/i18n";
import {
  balancedScore,
  houseNumberOf,
  mergeItineraries,
  rankGeocode,
  rideStatus,
  sortItineraries,
  type GeocodeMatch,
  type Itinerary,
  type Leg,
} from "@/lib/transit";

const leg = (mode: string, minutes: number, extra: Partial<Leg> = {}): Leg => ({
  mode,
  from: { name: "A", lat: 0, lon: 0 },
  to: { name: "B", lat: 0, lon: 0 },
  duration: minutes * 60,
  startTime: "2026-12-22T08:00:00Z",
  endTime: "2026-12-22T08:10:00Z",
  ...extra,
});
const trip = (minutes: number, walkMin: number, transfers: number, id: string): Itinerary => ({
  duration: minutes * 60,
  startTime: "2026-12-22T08:00:00Z",
  endTime: "2026-12-22T09:00:00Z",
  transfers,
  legs: [leg("WALK", walkMin), leg("BUS", minutes - walkMin, { tripId: id })],
});

describe("Sortierung Ausgewogen", () => {
  it("rechnet Dauer in Minuten + 0,5 x Fußminuten + 5 x Umstiege", () => {
    expect(balancedScore(trip(30, 10, 2, "a"))).toBe(30 + 5 + 10);
  });
  it("stellt den kleinsten Wert nach oben", () => {
    const quickButHard = trip(28, 20, 1, "a"); // 28 + 10 + 5 = 43
    const easy = trip(32, 4, 0, "b"); // 32 + 2 + 0 = 34
    expect(sortItineraries([quickButHard, easy], "mix")[0]).toBe(easy);
    expect(sortItineraries([quickButHard, easy], "fast")[0]).toBe(quickButHard);
  });
});

describe("Spätere Verbindungen", () => {
  it("zeigt keine Fahrt doppelt und keine reinen Fußwege", () => {
    const a = trip(30, 5, 0, "a");
    const walkOnly: Itinerary = { ...a, legs: [leg("WALK", 30)] };
    expect(mergeItineraries([a], [trip(30, 5, 0, "a"), trip(30, 5, 0, "b"), walkOnly])).toHaveLength(2);
  });
});

describe("Echtzeit", () => {
  const plan = "2026-12-22T08:00:00Z";
  it("meldet Verspätung", () => {
    expect(rideStatus({ mode: "BUS", realTime: true }, "2026-12-22T08:03:00Z", plan)).toEqual({ kind: "late", min: 3 });
  });
  it("meldet verfrühte Abfahrt", () => {
    expect(rideStatus({ mode: "BUS", realTime: true }, "2026-12-22T07:58:00Z", plan)).toEqual({ kind: "early", min: 2 });
  });
  it("schreibt ohne Echtzeit nie pünktlich", () => {
    expect(rideStatus({ mode: "BUS", realTime: false }, plan, plan)).toEqual({ kind: "none" });
    expect(rideStatus({ mode: "BUS", realTime: true }, plan, plan)).toEqual({ kind: "onTime" });
  });
  it("kennzeichnet Zusatzfahrten ohne Liniennummer statt pünktlich", () => {
    expect(rideStatus({ mode: "OTHER", displayName: "?", realTime: true }, plan, plan)).toEqual({ kind: "unknownLine" });
  });
  it("kennzeichnet Ausfälle", () => {
    expect(rideStatus({ mode: "BUS", cancelled: true, realTime: true }, plan, plan)).toEqual({ kind: "cancelled" });
  });
});

describe("Adresssuche", () => {
  const g = (type: string, name: string, houseNumber?: string): GeocodeMatch => ({
    type,
    name,
    lat: 1,
    lon: 2,
    zip: "80331",
    areas: [{ name: "München", default: true }],
    ...(houseNumber ? { houseNumber } : {}),
  });
  it("erkennt die Hausnummer, nicht die Postleitzahl", () => {
    expect(houseNumberOf("Marienplatz 8 München")).toBe("8");
    expect(houseNumberOf("Hauptstraße 12 a, 66111 Saarbrücken")).toBe("12a");
    expect(houseNumberOf("66111 Saarbrücken")).toBe("");
  });
  it("stellt die genaue Hausnummer vor Haltestellen und ähnliche Nummern", () => {
    const list = rankGeocode(
      [g("STOP", "Marienplatz"), g("ADDRESS", "Marienplatz 80", "80"), g("ADDRESS", "Marienplatz 8", "8")],
      "Marienplatz 8 München",
    );
    expect(list.map((x) => x.label)).toEqual(["Marienplatz 8, 80331 München", "Marienplatz", "Marienplatz 80, 80331 München"]);
  });
});

describe("Sprachen", () => {
  it("wählt gemerkte Sprache, dann Browsersprache, sonst Deutsch", () => {
    expect(pickLang("ar", ["en-US"])).toBe("ar");
    expect(pickLang(null, ["fr-FR", "en-US"])).toBe("en");
    expect(pickLang(null, ["fr-FR"])).toBe("de");
  });
  it("nutzt arabische Zahlformen für 1, 2, 3 bis 10 und ab 11", () => {
    expect(arCount(1, "one", "two", "few", "many")).toBe("one");
    expect(arCount(2, "one", "two", "few", "many")).toBe("two");
    expect(arCount(10, "one", "two", "few", "many")).toBe("10 few");
    expect(arCount(11, "one", "two", "few", "many")).toBe("11 many");
    expect(DICT.ar.transfers(3)).toBe("3 تبديلات");
    expect(fmtDuration("ar", 25 * 60)).toBe("25 دقيقة");
  });
});

import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MlMap, Marker } from "maplibre-gl";

import type { Dict, Lang } from "@/lib/i18n";
import { decodePolyline, hexColor, isWalk, type Itinerary, type NearStop, type Place } from "@/lib/transit";

type Ml = typeof import("maplibre-gl");

interface Props {
  lang: Lang;
  t: Dict;
  from: Place | null;
  to: Place | null;
  stops: NearStop[];
  route: Itinerary | null;
  onStop: (s: NearStop) => void;
}

const STYLE = "https://tiles.openfreemap.org/styles/liberty";

/** Karte mit Start A, Ziel B, nahen Haltestellen und der gewählten Strecke. Fällt sie aus, läuft die Suche weiter. */
export function RouteMap({ lang, t, from, to, stops, route, onStop }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<{ ml: Ml; map: MlMap } | null>(null);
  const [ready, setReady] = useState(0);
  const [failed, setFailed] = useState(false);
  const onStopRef = useRef(onStop);
  onStopRef.current = onStop;
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    let dead = false;
    let map: MlMap | undefined;
    setFailed(false);
    import("maplibre-gl")
      .then((mod) => {
        const ml = ((mod as unknown as { default?: Ml }).default ?? mod) as Ml;
        if (dead || !box.current) return;
        const tt = tRef.current;
        let styled = false;
        map = new ml.Map({
          container: box.current,
          style: STYLE,
          center: [10.4, 51.1],
          zoom: 4.6,
          cooperativeGestures: true,
          attributionControl: false,
          locale: {
            "CooperativeGesturesHandler.WindowsHelpText": tt.mapWin,
            "CooperativeGesturesHandler.MacHelpText": tt.mapMac,
            "CooperativeGesturesHandler.MobileHelpText": tt.mapMobile,
          },
        });
        const m = map;
        m.addControl(new ml.NavigationControl({ showCompass: false }));
        // Quellenangabe bleibt immer ausgeklappt sichtbar.
        m.addControl(new ml.AttributionControl({ compact: false }));
        m.on("error", () => {
          if (!styled && !dead) setFailed(true);
        });
        m.on("style.load", () => {
          if (dead) return;
          styled = true;
          const round = { "line-cap": "round", "line-join": "round" } as const;
          m.addSource("r", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          m.addLayer({ id: "r0", type: "line", source: "r", paint: { "line-color": "#fff", "line-width": 9 }, layout: round });
          m.addLayer({ id: "r1", type: "line", source: "r", filter: ["!", ["get", "walk"]], paint: { "line-color": ["get", "color"], "line-width": 5 }, layout: round });
          m.addLayer({ id: "r2", type: "line", source: "r", filter: ["get", "walk"], paint: { "line-color": "#10241a", "line-width": 4, "line-dasharray": [1, 1.2] } });
          live.current = { ml, map: m };
          setReady((v) => v + 1);
        });
      })
      .catch(() => {
        if (!dead) setFailed(true);
      });
    return () => {
      dead = true;
      live.current = null;
      try {
        map?.remove();
      } catch {
        /* Karte war schon entfernt */
      }
    };
  }, [lang]);

  // Start A und Ziel B
  useEffect(() => {
    const l = live.current;
    if (!l) return;
    const pins: Marker[] = [];
    for (const [p, letter] of [[from, "A"], [to, "B"]] as const) {
      if (!p) continue;
      const e = document.createElement("div");
      e.className = "hf-pin";
      e.textContent = letter;
      e.title = p.label;
      const k = new l.ml.Marker({ element: e }).setLngLat([p.lon, p.lat]).addTo(l.map);
      e.style.zIndex = "2";
      pins.push(k);
    }
    return () => pins.forEach((x) => x.remove());
  }, [ready, from, to]);

  // Haltestellen
  useEffect(() => {
    const l = live.current;
    if (!l) return;
    const dots = stops.map((s) => {
      const e = document.createElement("button");
      e.type = "button";
      e.className = "hf-dot";
      e.title = s.name;
      e.setAttribute("aria-label", `${tRef.current.departures} ${s.name}`);
      e.onclick = () => onStopRef.current(s);
      return new l.ml.Marker({ element: e }).setLngLat([s.lon, s.lat]).addTo(l.map);
    });
    return () => dots.forEach((x) => x.remove());
  }, [ready, stops]);

  // Gewählte Strecke, Fußwege gestrichelt
  useEffect(() => {
    const l = live.current;
    if (!l) return;
    const features = (route?.legs ?? [])
      .filter((leg) => leg.legGeometry)
      .map((leg) => ({
        type: "Feature" as const,
        properties: { walk: isWalk(leg), color: hexColor(leg.routeColor, "#00663a") },
        geometry: { type: "LineString" as const, coordinates: decodePolyline(leg.legGeometry ?? {}) },
      }))
      .filter((f) => f.geometry.coordinates.length > 1);
    (l.map.getSource("r") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features });
    const b = new l.ml.LngLatBounds();
    for (const f of features) for (const c of f.geometry.coordinates) b.extend(c);
    for (const p of [from, to]) if (p) b.extend([p.lon, p.lat]);
    if (!b.isEmpty())
      l.map.fitBounds(b, {
        padding: 45,
        maxZoom: 16,
        duration: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 500,
      });
  }, [ready, route, from, to]);

  return (
    <div className="hf-mapbox">
      {/* Die Karte bleibt für Namen und Bedienung immer von links nach rechts. */}
      <div ref={box} className="hf-map" dir="ltr" role="region" aria-label={t.map} hidden={failed} />
      {failed && <p className="hf-mapfail">{t.mapFail}</p>}
    </div>
  );
}

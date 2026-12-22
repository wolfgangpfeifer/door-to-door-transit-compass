import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { LocateFixed } from "lucide-react";

import { DICT, fmtDistance, fmtDuration, problemText, type Lang } from "@/lib/i18n";
import {
  Fail,
  SORT_KEYS,
  geocode,
  houseNumberOf,
  matchesHouseNumber,
  mergeItineraries,
  plan,
  sortItineraries,
  stopTimes,
  stopsAround,
  toProblem,
  walkMeters,
  type Itinerary,
  type NearStop,
  type Place,
  type PlanQuery,
  type Problem,
  type SortKey,
} from "@/lib/transit";

import { Nearby, type DepState, type NearState } from "./Nearby";
import { PlaceField, type Fav } from "./PlaceField";
import { Results } from "./Results";
import { RouteMap } from "./RouteMap";

type Side = "from" | "to";
type TimeMode = "now" | "dep" | "arr";
type Geo = "locating" | "denied" | "unavailable" | "unsupported" | null;
interface Note {
  no: string;
  label: string;
}

const FAVS_KEY = "hf-favs";
const SORT_KEY = "hf-sort";
const WALK_OPTIONS = [5, 10, 15, 20];
const NO_STOPS: NearStop[] = [];

const save = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* Speicher gesperrt: die Auswahl gilt dann nur für diesen Besuch */
  }
};
const load = (k: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null");
  } catch {
    return null;
  }
};
const isFav = (v: unknown): v is Fav => {
  const f = v as Partial<Fav> | null;
  return (
    !!f &&
    typeof f.name === "string" &&
    typeof f.label === "string" &&
    typeof f.lat === "number" &&
    typeof f.lon === "number"
  );
};

export function Planner({ lang }: { lang: Lang }) {
  const t = DICT[lang];

  const [text, setText] = useState<Record<Side, string>>({ from: "", to: "" });
  const [place, setPlace] = useState<Record<Side, Place | null>>({ from: null, to: null });
  const [mode, setMode] = useState<TimeMode>("now");
  const [when, setWhen] = useState("");
  const [walk, setWalk] = useState(15);
  const [sort, setSort] = useState<SortKey>("mix");
  const [favs, setFavs] = useState<Fav[]>([]);
  const [favName, setFavName] = useState("");
  const [favMsg, setFavMsg] = useState<
    { k: "hint" } | { k: "needName" } | { k: "saved"; name: string } | { k: "problem"; p: Problem }
  >({ k: "hint" });
  const [geo, setGeo] = useState<Geo>(null);

  const [phase, setPhase] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [busy, setBusy] = useState(false);
  const [its, setIts] = useState<Itinerary[]>([]);
  const [direct, setDirect] = useState<Itinerary | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [selected, setSelected] = useState<Itinerary | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [moreProblem, setMoreProblem] = useState<Problem | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [ends, setEnds] = useState<Record<Side, Place | null>>({ from: null, to: null });
  const [near, setNear] = useState<NearState | null>(null);
  const [nearProblem, setNearProblem] = useState<Problem | null>(null);
  const [dep, setDep] = useState<DepState | null>(null);
  const [closeSignal, setCloseSignal] = useState(0);

  // Antworten einer älteren Suche dürfen eine neuere nie überschreiben.
  const run = useRef(0);
  const nearRun = useRef(0);
  const depRun = useRef(0);
  const query = useRef<PlanQuery | null>(null);
  const nearTime = useRef(new Date());
  const now = useRef({ text, place, favs, mode, when, walk, its, next });
  now.current = { text, place, favs, mode, when, walk, its, next };
  const depBox = useRef<HTMLDivElement>(null);

  // Gespeicherte Orte und Sortierung liegen nur in diesem Browser.
  useEffect(() => {
    const f = load(FAVS_KEY);
    if (Array.isArray(f)) setFavs(f.filter(isFav));
    const s = load(SORT_KEY);
    if (SORT_KEYS.includes(s as SortKey)) setSort(s as SortKey);
  }, []);

  const setSide = (side: Side, value: string, p: Place | null) => {
    setText((x) => ({ ...x, [side]: value }));
    setPlace((x) => ({ ...x, [side]: p }));
  };

  /** Eingetippten Text in einen Ort auflösen: gespeicherter Name, sonst bester Treffer der Adresssuche. */
  async function resolve(side: Side, bias: Place | null, found: Note[]): Promise<Place> {
    const c = now.current;
    const known = c.place[side];
    if (known) return known;
    const q = c.text[side].trim();
    if (!q) throw new Fail({ k: side === "from" ? "needFrom" : "needTo" });
    const fav = c.favs.find((f) => f.name.toLowerCase() === q.toLowerCase());
    let hit: Place;
    if (fav) hit = { label: fav.label, lat: fav.lat, lon: fav.lon };
    else {
      const first = (await geocode(q, bias))[0];
      if (!first) throw new Fail({ k: "notFound", text: q });
      const want = houseNumberOf(q);
      if (want && !matchesHouseNumber(first, want)) found.push({ no: want, label: first.label });
      hit = { label: first.label, lat: first.lat, lon: first.lon };
    }
    setSide(side, hit.label, hit);
    return hit;
  }

  async function loadNearby(a: Place, b: Place, time: Date) {
    const n = ++nearRun.current;
    nearTime.current = time;
    try {
      const [start, dest] = await Promise.all([stopsAround(a), stopsAround(b)]);
      if (n !== nearRun.current) return;
      setNear({ start, dest });
    } catch (e) {
      if (n === nearRun.current) setNearProblem(toProblem(e));
    }
  }

  async function search(more: boolean) {
    const n = ++run.current;
    const c = now.current;
    setCloseSignal((x) => x + 1);
    setBusy(true);
    setMoreProblem(null);
    if (!more) {
      nearRun.current++;
      depRun.current++;
      setIts([]);
      setNext(null);
      setDirect(null);
      setSelected(null);
      setProblem(null);
      setNotes([]);
      setNear(null);
      setNearProblem(null);
      setDep(null);
      setPhase("loading");
    }
    try {
      let q = query.current;
      if (!more || !q) {
        const found: Note[] = [];
        const a = await resolve("from", c.place.to, found);
        const b = await resolve("to", a, found);
        if (n !== run.current) return;
        const time = c.mode === "now" ? new Date() : new Date(c.when);
        if (Number.isNaN(time.getTime())) throw new Fail({ k: "needTime" });
        q = { from: a, to: b, time, arriveBy: c.mode === "arr", walkMinutes: c.walk };
        query.current = q;
        setEnds({ from: a, to: b });
        setNotes(found);
        void loadNearby(a, b, c.mode === "arr" ? new Date() : time);
      }
      const p = await plan(q, more ? c.next : null);
      if (n !== run.current) return;
      const all = mergeItineraries(more ? c.its : [], p.itineraries ?? []);
      setIts(all);
      if (!more)
        setDirect((p.direct ?? []).find((i) => i.legs.every((l) => l.mode === "WALK")) ?? null);
      setNext(p.nextPageCursor || null);
      setSelected(null);
      setPhase("done");
    } catch (e) {
      if (n !== run.current) return;
      const pr = toProblem(e);
      if (more) setMoreProblem(pr);
      else {
        setProblem(pr);
        setPhase("error");
      }
    } finally {
      if (n === run.current) setBusy(false);
    }
  }

  async function departures(stop: NearStop) {
    const n = ++depRun.current;
    const time = nearTime.current;
    setDep({ stop, time, rows: null, problem: null });
    try {
      const rows = await stopTimes(stop.stopId, time);
      if (n !== depRun.current) return;
      setDep({ stop, time, rows, problem: null });
      depBox.current?.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth",
      });
    } catch (e) {
      if (n === depRun.current) setDep({ stop, time, rows: null, problem: toProblem(e) });
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void search(false);
  };

  const swap = () => {
    const c = now.current;
    const flipped = {
      text: { from: c.text.to, to: c.text.from },
      place: { from: c.place.to, to: c.place.from },
    };
    setText(flipped.text);
    setPlace(flipped.place);
    now.current = { ...c, ...flipped };
    if (query.current) void search(false);
  };

  const changeMode = (m: TimeMode) => {
    setMode(m);
    if (m !== "now" && !when) {
      const d = new Date();
      setWhen(new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16));
    }
  };

  // Der Standort wird erst nach dem Klick abgefragt.
  const locate = () => {
    if (!("geolocation" in navigator)) {
      setGeo("unsupported");
      return;
    }
    setGeo("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo(null);
        setSide("from", t.myLocationLabel, {
          label: t.myLocationLabel,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      (err) => setGeo(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  const saveFav = async (side: Side) => {
    const name = favName.trim();
    if (!name) {
      setFavMsg({ k: "needName" });
      document.getElementById("favname")?.focus();
      return;
    }
    try {
      const p = await resolve(side, now.current.place[side === "from" ? "to" : "from"], []);
      const list = [
        ...now.current.favs.filter((f) => f.name.toLowerCase() !== name.toLowerCase()),
        { name, ...p },
      ];
      setFavs(list);
      save(FAVS_KEY, list);
      setFavName("");
      setFavMsg({ k: "saved", name });
    } catch (e) {
      setFavMsg({ k: "problem", p: toProblem(e) });
    }
  };

  const removeFav = (f: Fav) => {
    const list = favs.filter((x) => x !== f);
    setFavs(list);
    save(FAVS_KEY, list);
  };

  const pickSort = (k: SortKey) => {
    setSort(k);
    save(SORT_KEY, k);
    setSelected(null);
  };

  const sorted = useMemo(() => sortItineraries(its, sort), [its, sort]);
  const sel = selected && sorted.includes(selected) ? selected : (sorted[0] ?? null);
  const shown = phase === "done" ? (sel ?? direct) : null;
  const stops = useMemo(() => (near ? [...near.start, ...near.dest] : NO_STOPS), [near]);

  const favText =
    favMsg.k === "hint"
      ? t.favHint
      : favMsg.k === "needName"
        ? t.favNeedName
        : favMsg.k === "saved"
          ? t.favSaved(favMsg.name)
          : problemText(t, favMsg.p);
  const geoText =
    geo === "locating"
      ? t.locating
      : geo === "denied"
        ? t.geoDenied
        : geo === "unavailable"
          ? t.geoUnavailable
          : geo === "unsupported"
            ? t.geoUnsupported
            : "";

  return (
    <>
      <div className="hf-sign">
        <div className="hf-wrap">
          <form className="hf-form" onSubmit={submit} autoComplete="off" noValidate>
            <PlaceField
              id="from"
              label={t.from}
              text={text.from}
              t={t}
              favs={favs}
              bias={place.to}
              closeSignal={closeSignal}
              onText={(v) => setSide("from", v, null)}
              onPick={(p) => setSide("from", p.label, p)}
            />
            <button
              type="button"
              className="hf-swap"
              aria-label={t.swap}
              title={t.swap}
              onClick={swap}
            >
              <span aria-hidden="true">⇄</span>
            </button>
            <PlaceField
              id="to"
              label={t.to}
              text={text.to}
              t={t}
              favs={favs}
              bias={place.from}
              closeSignal={closeSignal}
              onText={(v) => setSide("to", v, null)}
              onPick={(p) => setSide("to", p.label, p)}
            />
            <div className="hf-loc">
              <button
                type="button"
                className="hf-locbtn"
                onClick={locate}
                disabled={geo === "locating"}
              >
                <LocateFixed aria-hidden="true" size={18} />
                {t.myLocation}
              </button>
              <p role="status" className={geo && geo !== "locating" ? "hf-locmsg hf-locerr" : "hf-locmsg"}>
                {geoText}
              </p>
            </div>
            <div className="hf-opts">
              <div>
                <label htmlFor="mode">{t.time}</label>
                <select id="mode" value={mode} onChange={(e) => changeMode(e.target.value as TimeMode)}>
                  <option value="now">{t.now}</option>
                  <option value="dep">{t.depart}</option>
                  <option value="arr">{t.arrive}</option>
                </select>
              </div>
              {mode !== "now" && (
                <div>
                  <label htmlFor="when">{t.dateTime}</label>
                  <input
                    id="when"
                    type="datetime-local"
                    value={when}
                    onChange={(e) => setWhen(e.target.value)}
                  />
                </div>
              )}
              <div>
                <label htmlFor="walk">{t.maxWalk}</label>
                <select id="walk" value={walk} onChange={(e) => setWalk(Number(e.target.value))}>
                  {WALK_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {t.minutesOption(n)}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="hf-go" disabled={busy}>
                {t.search}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="hf-fav">
        <div className="hf-wrap">
          <details>
            <summary>{t.saved}</summary>
            <ul>
              {favs.map((f) => (
                <li className="hf-row" key={f.name}>
                  <span>
                    <b>
                      <bdi dir="auto">{f.name}</bdi>
                    </b>
                    <br />
                    <bdi dir="auto">{f.label}</bdi>
                  </span>
                  <button type="button" className="hf-b" onClick={() => setSide("from", f.label, f)}>
                    {t.asStart}
                  </button>
                  <button type="button" className="hf-b" onClick={() => setSide("to", f.label, f)}>
                    {t.asDest}
                  </button>
                  <button
                    type="button"
                    className="hf-b"
                    aria-label={t.removeNamed(f.name)}
                    onClick={() => removeFav(f)}
                  >
                    {t.remove}
                  </button>
                </li>
              ))}
            </ul>
            <div className="hf-row">
              <input
                id="favname"
                dir="auto"
                aria-label={t.favName}
                placeholder={t.favPlaceholder}
                value={favName}
                onChange={(e) => setFavName(e.target.value)}
              />
              <button type="button" className="hf-b" onClick={() => void saveFav("from")}>
                {t.saveStart}
              </button>
              <button type="button" className="hf-b" onClick={() => void saveFav("to")}>
                {t.saveDest}
              </button>
            </div>
            <p className="hf-hint" role="status">
              {favText}
            </p>
          </details>
        </div>
      </div>

      <main className="hf-wrap hf-main">
        <section aria-labelledby="h-res">
          <h2 id="h-res">{t.connections}</h2>
          <div className="hf-sort" role="group" aria-label={t.sorting}>
            {SORT_KEYS.map((k) => (
              <button
                type="button"
                key={k}
                className="hf-b"
                aria-pressed={k === sort}
                onClick={() => pickSort(k)}
              >
                {t.sort[k][0]}
              </button>
            ))}
          </div>
          <p className="hf-hint">{t.sort[sort][1]}</p>
          <div aria-live="polite">
            {notes.map((n) => (
              <p className="hf-msg hf-notice" key={n.no + n.label}>
                {t.houseNumberMissing(n.no)} <bdi dir="auto">{n.label}</bdi>
              </p>
            ))}
            {phase === "idle" && <p className="hf-msg">{t.intro}</p>}
            {phase === "loading" && <p className="hf-msg">{t.searching}</p>}
            {phase === "error" && problem && (
              <p className="hf-msg hf-err" role="alert">
                {problemText(t, problem)}
              </p>
            )}
            {phase === "done" &&
              (sorted.length ? (
                <Results
                  lang={lang}
                  t={t}
                  list={sorted}
                  selected={sel}
                  dest={ends.to}
                  onSelect={setSelected}
                />
              ) : (
                <p className="hf-msg">{t.none}</p>
              ))}
            {phase === "done" && direct && (
              <p className="hf-msg">
                {t.walkOnly(
                  fmtDuration(lang, direct.duration),
                  fmtDistance(lang, walkMeters(direct)),
                )}
              </p>
            )}
            {moreProblem && (
              <p className="hf-msg hf-err" role="alert">
                {problemText(t, moreProblem)}
              </p>
            )}
          </div>
          {phase === "done" && next && sorted.length > 0 && (
            <button
              type="button"
              className="hf-b hf-later"
              disabled={busy}
              onClick={() => void search(true)}
            >
              {t.later}
            </button>
          )}
        </section>
        <section aria-label={t.mapSection}>
          <RouteMap
            lang={lang}
            t={t}
            from={ends.from}
            to={ends.to}
            stops={stops}
            route={shown}
            onStop={(s) => void departures(s)}
          />
          <div ref={depBox}>
            <Nearby
              lang={lang}
              t={t}
              near={near}
              nearProblem={nearProblem}
              dep={dep}
              onStop={(s) => void departures(s)}
            />
          </div>
        </section>
      </main>
    </>
  );
}

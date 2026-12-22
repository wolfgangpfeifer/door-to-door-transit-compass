import { dayLabel, fmtDistance, fmtDuration, hm, type Dict, type Lang } from "@/lib/i18n";
import {
  hexColor,
  isWalk,
  itineraryKey,
  rides,
  rideStatus,
  walkMeters,
  type Itinerary,
  type Leg,
  type Place,
} from "@/lib/transit";

import { LineChip, StatusNote } from "./bits";

interface Props {
  lang: Lang;
  t: Dict;
  list: Itinerary[];
  selected: Itinerary | null;
  dest: Place | null;
  onSelect: (i: Itinerary) => void;
}

function Step({ leg, last, lang, t }: { leg: Leg; last: boolean; lang: Lang; t: Dict }) {
  if (isWalk(leg)) {
    const dur = fmtDuration(lang, leg.duration);
    return (
      <li>
        <time>{hm(leg.startTime)}</time>
        <div>
          {last ? (
            t.walkToDest(dur)
          ) : (
            <>
              {t.walkUntil(dur)} <bdi dir="auto">{leg.to.name}</bdi>
            </>
          )}
          <small>{fmtDistance(lang, leg.distance ?? 0)}</small>
        </div>
      </li>
    );
  }
  const track = (p: Leg["from"]) =>
    p.track ? (
      <>
        , {t.platform} <bdi dir="auto">{p.track}</bdi>
      </>
    ) : null;
  return (
    <li>
      <time>{hm(leg.startTime)}</time>
      <div>
        <LineChip line={leg} t={t} /> {t.mode[leg.mode] ?? ""} {t.direction}{" "}
        <bdi dir="auto">{leg.headsign ?? ""}</bdi>
        <StatusNote status={rideStatus(leg, leg.startTime, leg.scheduledStartTime)} t={t} />
        <small>
          {t.board} <bdi dir="auto">{leg.from.name}</bdi>
          {track(leg.from)}
        </small>
        <small>
          {t.alight} <bdi dir="auto">{leg.to.name}</bdi>
          {track(leg.to)} {t.at} {hm(leg.endTime)}
        </small>
      </div>
    </li>
  );
}

/** Liste der Verbindungen. Die gewählte ist aufgeklappt und zeigt alle Schritte. */
export function Results({ lang, t, list, selected, dest, onSelect }: Props) {
  const fast = Math.min(...list.map((i) => i.duration));
  const wk = Math.min(...list.map(walkMeters));
  const today = new Date().toDateString();
  return (
    <>
      {list.map((i) => {
        const on = i === selected;
        const day =
          new Date(i.startTime).toDateString() !== today ? `${dayLabel(lang, i.startTime)} ` : "";
        return (
          <article key={itineraryKey(i)} className={on ? "hf-c hf-on" : "hf-c"}>
            <button type="button" aria-expanded={on} onClick={() => onSelect(i)}>
              <span className="hf-top">
                <span>
                  {day}
                  {t.range(hm(i.startTime), hm(i.endTime))}
                </span>
                <span>{fmtDuration(lang, i.duration)}</span>
              </span>
              <span className="hf-bar" aria-hidden="true">
                {i.legs.map((l, n) =>
                  isWalk(l) ? (
                    <i key={n} className="hf-w" style={{ flex: Math.max(l.duration, 60) }} />
                  ) : (
                    <i
                      key={n}
                      style={{
                        flex: `${Math.max(l.duration, 60)} 0 42px`,
                        background: hexColor(l.routeColor, "#00663a"),
                        color: hexColor(l.routeTextColor, "#ffffff"),
                      }}
                    >
                      <bdi dir="auto">{l.displayName ?? ""}</bdi>
                    </i>
                  ),
                )}
              </span>
              <span className="hf-sr">
                {rides(i)
                  .map((l) => `${t.mode[l.mode] ?? ""} ${l.displayName ?? ""}`)
                  .join(t.then)}
              </span>
              <span className="hf-meta">
                <span>{t.walkDistance(fmtDistance(lang, walkMeters(i)))}</span>
                <span>{t.transfers(i.transfers)}</span>
                {rides(i).some((l) => l.cancelled) && (
                  <span className="hf-err">{t.tripCancelled}</span>
                )}
                {i.duration === fast && <b>{t.fastest}</b>}
                {walkMeters(i) === wk && <b>{t.leastWalk}</b>}
              </span>
            </button>
            {on && (
              <ol className="hf-steps">
                {i.legs.map((l, n) => (
                  <Step key={n} leg={l} last={n === i.legs.length - 1} lang={lang} t={t} />
                ))}
                <li>
                  <time>{hm(i.endTime)}</time>
                  <div>
                    {t.arrival} <bdi dir="auto">{dest?.label ?? ""}</bdi>
                  </div>
                </li>
              </ol>
            )}
          </article>
        );
      })}
    </>
  );
}

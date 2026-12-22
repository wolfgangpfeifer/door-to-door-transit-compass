import { fmtDistance, hm, problemText, type Dict, type Lang } from "@/lib/i18n";
import { rideStatus, type NearStop, type Problem, type StopTime } from "@/lib/transit";

import { LineChip, StatusNote } from "./bits";

export interface NearState {
  start: NearStop[];
  dest: NearStop[];
}

export interface DepState {
  stop: NearStop;
  time: Date;
  rows: StopTime[] | null;
  problem: Problem | null;
}

interface Props {
  lang: Lang;
  t: Dict;
  near: NearState | null;
  nearProblem: Problem | null;
  dep: DepState | null;
  onStop: (s: NearStop) => void;
}

/** Haltestellen im Umkreis von Start und Ziel. Abfahrten laden erst beim Antippen. */
export function Nearby({ lang, t, near, nearProblem, dep, onStop }: Props) {
  return (
    <>
      <div className="hf-near">
        {nearProblem && <p className="hf-err">{problemText(t, nearProblem)}</p>}
        {near &&
          ([
            [t.stopsStart, near.start],
            [t.stopsDest, near.dest],
          ] as const).map(([title, list]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {list.length ? (
                  list.map((s) => (
                    <li key={s.stopId}>
                      <button type="button" onClick={() => onStop(s)}>
                        <bdi dir="auto">{s.name}</bdi>
                        <span>{fmtDistance(lang, s.d)}</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li>{t.noStops}</li>
                )}
              </ul>
            </div>
          ))}
        {near && <p className="hf-hint hf-span">{t.nearHint}</p>}
      </div>
      <div className="hf-dep" aria-live="polite">
        {dep && (
          <>
            <h2>
              <bdi dir="auto">{dep.stop.name}</bdi>
              {dep.rows ? `, ${t.departuresFrom(hm(dep.time))}` : ""}
            </h2>
            {dep.problem ? (
              <p className="hf-err">{problemText(t, dep.problem)}</p>
            ) : !dep.rows ? (
              <p>{t.depLoading}</p>
            ) : dep.rows.length ? (
              <table>
                <tbody>
                  {dep.rows.map((x, n) => (
                    <tr key={n}>
                      <td>
                        <b>{x.place.departure ? hm(x.place.departure) : ""}</b>
                      </td>
                      <td>
                        <LineChip line={x} t={t} />
                      </td>
                      <td>
                        <bdi dir="auto">{x.headsign ?? ""}</bdi>
                        <StatusNote
                          status={rideStatus(x, x.place.departure, x.place.scheduledDeparture)}
                          t={t}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>{t.noDepartures}</p>
            )}
          </>
        )}
      </div>
    </>
  );
}

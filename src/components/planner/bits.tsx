import type { Dict } from "@/lib/i18n";
import { hexColor, type RideStatus } from "@/lib/transit";

interface Line {
  mode: string;
  displayName?: string;
  routeShortName?: string;
  routeColor?: string;
  routeTextColor?: string;
}

/** Liniennummer in den von der Schnittstelle gelieferten Farben. */
export function LineChip({ line, t }: { line: Line; t: Dict }) {
  return (
    <bdi
      dir="auto"
      className="hf-ln"
      style={{
        background: hexColor(line.routeColor, "#00663a"),
        color: hexColor(line.routeTextColor, "#ffffff"),
      }}
    >
      {line.displayName || line.routeShortName || t.mode[line.mode] || t.line}
    </bdi>
  );
}

/** Ausfall, Zusatzfahrt, Verspätung oder verfrühte Abfahrt. Ohne Echtzeit erscheint nichts. */
export function StatusNote({ status, t }: { status: RideStatus; t: Dict }) {
  switch (status.kind) {
    case "cancelled":
      return <span className="hf-err"> {t.cancelled}</span>;
    case "unknownLine":
      return <span className="hf-note"> ({t.unknownLine})</span>;
    case "late":
      return (
        <span className="hf-err">
          {" "}
          <span aria-hidden="true">{t.late(status.min)}</span>
          <span className="hf-sr">{t.lateLong(status.min)}</span>
        </span>
      );
    case "early":
      return <span className="hf-err"> {t.early(status.min)}</span>;
    case "onTime":
      return <span> ({t.onTime})</span>;
    default:
      return null;
  }
}

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import type { Dict } from "@/lib/i18n";
import { geocode, type Place } from "@/lib/transit";

export interface Fav extends Place {
  name: string;
}

interface Item extends Place {
  title: string;
  sub: string;
}

interface Props {
  id: "from" | "to";
  label: string;
  text: string;
  t: Dict;
  favs: Fav[];
  /** Ort des anderen Felds: Treffer in seiner Nähe stehen vorn. */
  bias: Place | null;
  /** Ändert sich der Wert, schließt die Liste und offene Abfragen verfallen. */
  closeSignal: number;
  onText: (text: string) => void;
  onPick: (p: Place) => void;
  children?: ReactNode;
}

/** Adressfeld mit Vorschlägen, per Tastatur bedienbar. Suche ab 3 Zeichen, 350 ms verzögert. */
export function PlaceField({ id, label, text, t, favs, bias, closeSignal, onText, onPick, children }: Props) {
  const [list, setList] = useState<Item[]>([]);
  const [cur, setCur] = useState(-1);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const no = useRef(0);
  const ul = useRef<HTMLUListElement>(null);

  const favHits = (q: string): Item[] =>
    favs
      .filter((f) => !q || f.name.toLowerCase().includes(q.toLowerCase()))
      .map((f) => ({ label: f.label, lat: f.lat, lon: f.lon, title: f.name, sub: f.label }));

  const show = (items: Item[]) => {
    setList(items);
    setCur(-1);
    setOpen(items.length > 0);
  };
  const close = () => {
    setOpen(false);
    setCur(-1);
  };
  const cancel = () => {
    no.current++;
    clearTimeout(timer.current);
    close();
  };

  useEffect(cancel, [closeSignal]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (cur >= 0) ul.current?.children[cur]?.scrollIntoView({ block: "nearest" });
  }, [cur]);

  const pick = (p: Item) => {
    onPick({ label: p.label, lat: p.lat, lon: p.lon });
    cancel();
  };

  const change = (value: string) => {
    onText(value);
    clearTimeout(timer.current);
    const q = value.trim();
    const n = ++no.current;
    show(favHits(q));
    if (q.length >= 3)
      timer.current = setTimeout(() => {
        geocode(q, bias)
          .then((g) => {
            if (n !== no.current || document.activeElement !== input.current) return;
            show([
              ...favHits(q),
              ...g.map((s) => ({ label: s.label, lat: s.lat, lon: s.lon, title: s.label, sub: t.kind[s.kind] })),
            ]);
          })
          .catch(() => {
            /* Vorschläge sind eine Hilfe. Fehler meldet erst die Suche. */
          });
      }, 350);
  };

  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open || !list.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setCur((c) => (c + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length);
    } else if (e.key === "Enter" && cur >= 0) {
      const p = list[cur];
      if (p) {
        e.preventDefault();
        pick(p);
      }
    } else if (e.key === "Escape") close();
  };

  return (
    <div className="hf-f">
      <label htmlFor={id}>{label}</label>
      <div>
        <input
          ref={input}
          id={id}
          dir="auto"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-s`}
          aria-autocomplete="list"
          aria-activedescendant={open && cur >= 0 ? `${id}-o${cur}` : undefined}
          autoComplete="off"
          placeholder={t.placeholder}
          value={text}
          onChange={(e) => change(e.target.value)}
          onFocus={(e) => {
            e.target.select();
            if (!e.target.value) show(favHits(""));
          }}
          onBlur={() => setTimeout(close, 150)}
          onKeyDown={key}
        />
        {children}
      </div>
      <ul className="hf-sug" id={`${id}-s`} role="listbox" aria-label={label} hidden={!open} ref={ul}>
        {list.map((p, i) => (
          <li
            key={`${p.title}|${p.lat}|${p.lon}`}
            id={`${id}-o${i}`}
            role="option"
            aria-selected={i === cur}
            onMouseDown={(e) => {
              e.preventDefault();
              pick(p);
            }}
          >
            <bdi dir="auto">{p.title}</bdi>
            <small>
              <bdi dir="auto">{p.sub}</bdi>
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}

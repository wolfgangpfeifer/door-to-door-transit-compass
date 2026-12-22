/** Texte der Oberfläche in Deutsch, amerikanischem Englisch und einfachem Hocharabisch. */
import type { PlaceKind, Problem, SortKey } from "./transit";

export const LANGS = ["de", "en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
export const DIR: Record<Lang, "ltr" | "rtl"> = { de: "ltr", en: "ltr", ar: "rtl" };
export const LANG_NAME: Record<Lang, string> = { de: "Deutsch", en: "English", ar: "العربية" };
export const LANG_KEY = "hf-lang";

/** Startsprache: gemerkte Auswahl, sonst Browsersprache, sonst Deutsch. */
export function pickLang(stored: string | null, browser: readonly string[]): Lang {
  if (isLang(stored)) return stored;
  for (const b of browser) {
    const short = b.toLowerCase().slice(0, 2);
    if (isLang(short)) return short;
  }
  return "de";
}

/* ---------- Zahlen, Zeiten, Entfernungen ---------- */

// Ziffern immer 0 bis 9, Zeit immer im 24-Stunden-Format.
const LOCALE: Record<Lang, string> = { de: "de-DE", en: "en-US", ar: "ar-u-nu-latn" };

export const hm = (s: string | Date) =>
  new Date(s).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

export const dayLabel = (lang: Lang, s: string) =>
  new Date(s).toLocaleDateString(LOCALE[lang], {
    weekday: "short",
    day: "numeric",
    month: "numeric",
  });

/** Arabische Zahlformen: 1, 2, 3 bis 10 und ab 11. */
export function arCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

const arMinutes = (m: number) => arCount(m, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة");
const arHours = (h: number) => arCount(h, "ساعة واحدة", "ساعتان", "ساعات", "ساعة");

export function fmtDuration(lang: Lang, seconds: number): string {
  const m = Math.round(seconds / 60);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (lang === "ar") {
    if (m < 60) return arMinutes(m);
    return r ? `${arHours(h)} و${arMinutes(r)}` : arHours(h);
  }
  return m < 60 ? `${m} min` : `${h} h ${r} min`;
}

export function fmtDistance(lang: Lang, m: number): string {
  const [unitM, unitKm] = lang === "ar" ? ["م", "كم"] : ["m", "km"];
  if (m < 1000) return `${Math.round(m / 10) * 10} ${unitM}`;
  const km = (m / 1000).toLocaleString(lang === "de" ? "de-DE" : "en-US", {
    maximumFractionDigits: 1,
  });
  return `${km} ${unitKm}`;
}

/* ---------- Texte ---------- */

const de = {
  metaTitle: "Haustür-Fahrplan – mit Bus und Bahn von Adresse zu Adresse",
  metaDescription:
    "Verbindungen mit Bus und Bahn von einer genauen Adresse zu einer anderen, in ganz Deutschland. Mit Fußweg, Umstiegen, Karte und Abfahrten. Ohne Anmeldung, ohne Werbung.",
  language: "Sprache",
  home: "Zur Startseite",
  from: "Von",
  to: "Nach",
  placeholder: "Straße, Hausnummer, Ort",
  swap: "Start und Ziel tauschen",
  myLocation: "Mein Standort",
  myLocationLabel: "Mein Standort",
  locating: "Standort wird ermittelt …",
  geoDenied:
    "Der Zugriff auf den Standort wurde abgelehnt. Bitte den Standort im Browser erlauben oder die Adresse eintippen.",
  geoUnavailable:
    "Der Standort konnte nicht ermittelt werden. Bitte noch einmal versuchen oder die Adresse eintippen.",
  geoUnsupported: "Dieser Browser kann den Standort nicht ermitteln. Bitte die Adresse eintippen.",
  time: "Zeit",
  now: "Jetzt losgehen",
  depart: "Abfahrt ab",
  arrive: "Ankunft bis",
  dateTime: "Datum und Uhrzeit",
  maxWalk: "Fußweg je Seite höchstens",
  minutesOption: (n: number) => `${n} Minuten`,
  search: "Verbindung suchen",
  saved: "Gespeicherte Orte",
  favName: "Name für den Ort",
  favPlaceholder: "Name, z. B. Büro",
  saveStart: "Start speichern",
  saveDest: "Ziel speichern",
  favHint:
    "Gespeicherte Orte bleiben nur in diesem Browser. Ihr Name lässt sich oben direkt eintippen.",
  favNeedName: "Bitte zuerst einen Namen eingeben.",
  favSaved: (name: string) => `„${name}“ gespeichert.`,
  asStart: "Als Start",
  asDest: "Als Ziel",
  remove: "Löschen",
  removeNamed: (name: string) => `${name} löschen`,
  connections: "Verbindungen",
  sorting: "Sortierung",
  sort: {
    mix: [
      "Ausgewogen",
      "Fahrzeit plus Zuschläge: jede Minute Fußweg zählt 1,5-fach, jeder Umstieg wie 5 Minuten extra.",
    ],
    fast: ["Schnellste", "Kürzeste Zeit von Tür zu Tür."],
    walk: ["Wenig laufen", "Kürzester Fußweg insgesamt."],
    chg: ["Wenig umsteigen", "Wenigste Umstiege, danach kürzeste Zeit."],
    time: ["Nach Uhrzeit", "Früheste Abfahrt zuerst."],
  } as Record<SortKey, [string, string]>,
  intro: "Start und Ziel eingeben, dann „Verbindung suchen“.",
  searching: "Suche läuft …",
  later: "Spätere Verbindungen",
  none: "Keine Verbindung mit Bus oder Bahn gefunden. Mehr Fußweg erlauben oder eine andere Zeit wählen.",
  walkOnly: (dur: string, dist: string) => `Ganz zu Fuß: ${dur}, ${dist}`,
  range: (a: string, b: string) => `${a} bis ${b}`,
  fastest: "schnellste",
  leastWalk: "kürzester Fußweg",
  walkDistance: (d: string) => `${d} Fußweg`,
  transfers: (n: number) => (n === 0 ? "ohne Umstieg" : n === 1 ? "1 Umstieg" : `${n} Umstiege`),
  tripCancelled: "Fahrt fällt aus",
  cancelled: "fällt aus",
  onTime: "pünktlich",
  late: (n: number) => `+${n} min`,
  lateLong: (n: number) => `${n} min später`,
  early: (n: number) => `${n} min früher`,
  unknownLine: "Zusatzfahrt, Liniennummer nicht angegeben",
  then: ", dann ",
  line: "Linie",
  walkToDest: (dur: string) => `${dur} zu Fuß zum Ziel`,
  walkUntil: (dur: string) => `${dur} zu Fuß bis`,
  direction: "Richtung",
  board: "Einstieg",
  alight: "Ausstieg",
  platform: "Steig",
  at: "um",
  arrival: "Ankunft",
  mapSection: "Karte und Haltestellen",
  map: "Karte",
  stopsStart: "Haltestellen am Start",
  stopsDest: "Haltestellen am Ziel",
  noStops: "Keine im Umkreis von 600 m",
  nearHint: "Entfernung in Luftlinie. Antippen zeigt die nächsten Abfahrten.",
  departures: "Abfahrten",
  departuresFrom: (time: string) => `Abfahrten ab ${time}`,
  depLoading: "Abfahrten werden geladen …",
  noDepartures: "Keine Abfahrten gefunden.",
  mapFail: "Die Karte konnte nicht geladen werden. Die Verbindungssuche funktioniert trotzdem.",
  mapWin: "Zum Zoomen Strg gedrückt halten und scrollen",
  mapMac: "Zum Zoomen ⌘ gedrückt halten und scrollen",
  mapMobile: "Karte mit zwei Fingern bewegen",
  kind: { stop: "Haltestelle", place: "Ort", address: "Adresse" } as Record<PlaceKind, string>,
  mode: {
    BUS: "Bus",
    TRAM: "Bahn",
    SUBWAY: "U-Bahn",
    SUBURBAN: "S-Bahn",
    METRO: "S-Bahn",
    RAIL: "Zug",
    REGIONAL_RAIL: "Zug",
    REGIONAL_FAST_RAIL: "Zug",
    HIGHSPEED_RAIL: "Fernzug",
    LONG_DISTANCE: "Fernzug",
    NIGHT_RAIL: "Nachtzug",
    ODM: "Rufbus",
    COACH: "Fernbus",
    FERRY: "Fähre",
  } as Record<string, string>,
  houseNumberMissing: (no: string) =>
    `Hausnummer ${no} wurde nicht gefunden. Verwendet wird:`,
  err: {
    offline: "Keine Verbindung zum Fahrplandienst. Bitte Internetzugang prüfen.",
    busy: "Der Fahrplandienst ist gerade überlastet. Bitte in einer Minute noch einmal versuchen.",
    http: (status: number) => `Der Fahrplandienst meldet einen Fehler (${status}).`,
    other: "Es ist ein unerwarteter Fehler aufgetreten. Bitte noch einmal versuchen.",
    needFrom: "Bitte einen Start eingeben.",
    needTo: "Bitte ein Ziel eingeben.",
    needTime: "Bitte Datum und Uhrzeit angeben.",
    notFound: (text: string) =>
      `„${text}“ wurde nicht gefunden. Bitte Straße, Hausnummer und Ort prüfen.`,
  },
  footDisclaimer:
    "Angaben ohne Gewähr. Kein offizielles Angebot eines Verkehrsunternehmens. Verspätungen erscheinen nur, wenn der Betreiber sie liefert.",
  footTimetable: "Fahrplanauskunft:",
  footSources: "Datenquellen",
  footMap: "Karte:",
  footData: "Daten",
  footOsm: "OpenStreetMap-Mitwirkende",
  footSource: "Quellcode",
  footSourcePending: "Quellcode (Link folgt)",
  footContact: "Kontakt",
  imprint: "Impressum",
  privacy: "Datenschutz",
  draft: "Entwurf, noch zu prüfen",
  notFoundTitle: "Seite nicht gefunden",
  notFoundText: "Diese Seite gibt es nicht.",
};

export type Dict = typeof de;

const en: Dict = {
  metaTitle: "Haustür-Fahrplan – door to door by bus and train in Germany",
  metaDescription:
    "Find bus and train connections from one exact address to another, anywhere in Germany. With walking time, transfers, a map, and departures. No sign-up, no ads.",
  language: "Language",
  home: "Go to the home page",
  from: "From",
  to: "To",
  placeholder: "Street, house number, city",
  swap: "Swap start and destination",
  myLocation: "My location",
  myLocationLabel: "My location",
  locating: "Finding your location …",
  geoDenied:
    "Access to your location was denied. Please allow location access in your browser or type the address.",
  geoUnavailable: "Your location could not be found. Please try again or type the address.",
  geoUnsupported: "This browser cannot find your location. Please type the address.",
  time: "Time",
  now: "Leave now",
  depart: "Depart after",
  arrive: "Arrive by",
  dateTime: "Date and time",
  maxWalk: "Maximum walk at each end",
  minutesOption: (n) => `${n} minutes`,
  search: "Find connection",
  saved: "Saved places",
  favName: "Name for the place",
  favPlaceholder: "Name, e.g. Office",
  saveStart: "Save start",
  saveDest: "Save destination",
  favHint: "Saved places stay in this browser only. You can type their name directly above.",
  favNeedName: "Please enter a name first.",
  favSaved: (name) => `“${name}” saved.`,
  asStart: "As start",
  asDest: "As destination",
  remove: "Delete",
  removeNamed: (name) => `Delete ${name}`,
  connections: "Connections",
  sorting: "Sort order",
  sort: {
    mix: [
      "Balanced",
      "Travel time plus extras: each minute of walking counts 1.5 times, each transfer like 5 extra minutes.",
    ],
    fast: ["Fastest", "Shortest time from door to door."],
    walk: ["Less walking", "Shortest total walk."],
    chg: ["Fewer transfers", "Fewest transfers, then shortest time."],
    time: ["By time", "Earliest departure first."],
  },
  intro: "Enter start and destination, then “Find connection”.",
  searching: "Searching …",
  later: "Later connections",
  none: "No bus or train connection found. Allow more walking or choose another time.",
  walkOnly: (dur, dist) => `Walking all the way: ${dur}, ${dist}`,
  range: (a, b) => `${a} to ${b}`,
  fastest: "fastest",
  leastWalk: "shortest walk",
  walkDistance: (d) => `${d} walking`,
  transfers: (n) => (n === 0 ? "no transfers" : n === 1 ? "1 transfer" : `${n} transfers`),
  tripCancelled: "Trip canceled",
  cancelled: "canceled",
  onTime: "on time",
  late: (n) => `+${n} min`,
  lateLong: (n) => `${n} min late`,
  early: (n) => `${n} min early`,
  unknownLine: "Extra trip, line number not given",
  then: ", then ",
  line: "Line",
  walkToDest: (dur) => `${dur} walk to the destination`,
  walkUntil: (dur) => `${dur} walk to`,
  direction: "toward",
  board: "Get on at",
  alight: "Get off at",
  platform: "platform",
  at: "at",
  arrival: "Arrival",
  mapSection: "Map and stops",
  map: "Map",
  stopsStart: "Stops near the start",
  stopsDest: "Stops near the destination",
  noStops: "None within 600 m",
  nearHint: "Distance in a straight line. Tap a stop to see the next departures.",
  departures: "Departures",
  departuresFrom: (time) => `Departures from ${time}`,
  depLoading: "Loading departures …",
  noDepartures: "No departures found.",
  mapFail: "The map could not be loaded. The connection search still works.",
  mapWin: "Hold Ctrl and scroll to zoom",
  mapMac: "Hold ⌘ and scroll to zoom",
  mapMobile: "Use two fingers to move the map",
  kind: { stop: "Stop", place: "Place", address: "Address" },
  mode: {
    BUS: "Bus",
    TRAM: "Tram",
    SUBWAY: "U-Bahn",
    SUBURBAN: "S-Bahn",
    METRO: "S-Bahn",
    RAIL: "Train",
    REGIONAL_RAIL: "Train",
    REGIONAL_FAST_RAIL: "Train",
    HIGHSPEED_RAIL: "Long-distance train",
    LONG_DISTANCE: "Long-distance train",
    NIGHT_RAIL: "Night train",
    ODM: "On-demand bus",
    COACH: "Long-distance bus",
    FERRY: "Ferry",
  },
  houseNumberMissing: (no) => `House number ${no} was not found. Using:`,
  err: {
    offline: "No connection to the timetable service. Please check your internet access.",
    busy: "The timetable service is overloaded right now. Please try again in a minute.",
    http: (status) => `The timetable service reports an error (${status}).`,
    other: "An unexpected error occurred. Please try again.",
    needFrom: "Please enter a start.",
    needTo: "Please enter a destination.",
    needTime: "Please enter a date and time.",
    notFound: (text) => `“${text}” was not found. Please check street, house number, and city.`,
  },
  footDisclaimer:
    "Information without guarantee. Not an official service of any transit operator. Delays appear only when the operator provides them.",
  footTimetable: "Timetable data:",
  footSources: "data sources",
  footMap: "Map:",
  footData: "data",
  footOsm: "OpenStreetMap contributors",
  footSource: "Source code",
  footSourcePending: "Source code (link to follow)",
  footContact: "Contact",
  imprint: "Legal notice",
  privacy: "Privacy",
  draft: "Draft, still to be reviewed",
  notFoundTitle: "Page not found",
  notFoundText: "This page does not exist.",
};

const ar: Dict = {
  metaTitle: "Haustür-Fahrplan – بالحافلة والقطار من عنوان إلى عنوان في ألمانيا",
  metaDescription:
    "ابحث عن رحلات الحافلة والقطار من عنوان محدد إلى عنوان آخر في كل ألمانيا. مع مدة المشي والتبديلات والخريطة ومواعيد المغادرة. بدون تسجيل وبدون إعلانات.",
  language: "اللغة",
  home: "إلى الصفحة الرئيسية",
  from: "من",
  to: "إلى",
  placeholder: "الشارع، رقم البيت، المدينة",
  swap: "تبديل البداية والوجهة",
  myLocation: "موقعي",
  myLocationLabel: "موقعي",
  locating: "جارٍ تحديد الموقع …",
  geoDenied: "تم رفض الوصول إلى الموقع. اسمح بالموقع في المتصفح أو اكتب العنوان.",
  geoUnavailable: "تعذّر تحديد الموقع. حاول مرة أخرى أو اكتب العنوان.",
  geoUnsupported: "هذا المتصفح لا يستطيع تحديد الموقع. اكتب العنوان.",
  time: "الوقت",
  now: "أنطلق الآن",
  depart: "المغادرة من الساعة",
  arrive: "الوصول حتى الساعة",
  dateTime: "التاريخ والوقت",
  maxWalk: "أقصى مشي في كل طرف",
  minutesOption: (n) => arCount(n, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة"),
  search: "ابحث عن رحلة",
  saved: "الأماكن المحفوظة",
  favName: "اسم المكان",
  favPlaceholder: "الاسم، مثلًا: المكتب",
  saveStart: "حفظ البداية",
  saveDest: "حفظ الوجهة",
  favHint: "الأماكن المحفوظة تبقى في هذا المتصفح فقط. يمكنك كتابة اسمها في الأعلى مباشرة.",
  favNeedName: "اكتب اسمًا أولًا.",
  favSaved: (name) => `تم حفظ «${name}».`,
  asStart: "كبداية",
  asDest: "كوجهة",
  remove: "حذف",
  removeNamed: (name) => `حذف ${name}`,
  connections: "الرحلات",
  sorting: "الترتيب",
  sort: {
    mix: [
      "متوازن",
      "مدة الرحلة مع إضافات: كل دقيقة مشي تُحسب 1.5 مرة، وكل تبديل يُحسب 5 دقائق إضافية.",
    ],
    fast: ["الأسرع", "أقصر وقت من الباب إلى الباب."],
    walk: ["مشي قليل", "أقصر مشي في المجموع."],
    chg: ["تبديل قليل", "أقل عدد من التبديلات، ثم أقصر وقت."],
    time: ["حسب الوقت", "أبكر مغادرة أولًا."],
  },
  intro: "اكتب البداية والوجهة، ثم اضغط «ابحث عن رحلة».",
  searching: "جارٍ البحث …",
  later: "رحلات لاحقة",
  none: "لم نجد رحلة بالحافلة أو القطار. اسمح بمشي أكثر أو اختر وقتًا آخر.",
  walkOnly: (dur, dist) => `مشيًا كل الطريق: ${dur}، ${dist}`,
  range: (a, b) => `${a} إلى ${b}`,
  fastest: "الأسرع",
  leastWalk: "أقصر مشي",
  walkDistance: (d) => `${d} مشيًا`,
  transfers: (n) =>
    n === 0 ? "بدون تبديل" : arCount(n, "تبديل واحد", "تبديلان", "تبديلات", "تبديلًا"),
  tripCancelled: "الرحلة ملغاة",
  cancelled: "ملغاة",
  onTime: "في الموعد",
  late: (n) => `تأخير ${arCount(n, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة")}`,
  lateLong: (n) => `تأخير ${arCount(n, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة")}`,
  early: (n) => `أبكر بـ ${arCount(n, "دقيقة واحدة", "دقيقتين", "دقائق", "دقيقة")}`,
  unknownLine: "رحلة إضافية، رقم الخط غير مذكور",
  then: "، ثم ",
  line: "خط",
  walkToDest: (dur) => `${dur} مشيًا إلى الوجهة`,
  walkUntil: (dur) => `${dur} مشيًا حتى`,
  direction: "باتجاه",
  board: "الصعود من",
  alight: "النزول في",
  platform: "الرصيف",
  at: "الساعة",
  arrival: "الوصول",
  mapSection: "الخريطة والمحطات",
  map: "الخريطة",
  stopsStart: "محطات قرب البداية",
  stopsDest: "محطات قرب الوجهة",
  noStops: "لا توجد محطات ضمن 600 م",
  nearHint: "المسافة بخط مستقيم. اضغط على محطة لعرض المغادرات القادمة.",
  departures: "المغادرات",
  departuresFrom: (time) => `المغادرات من الساعة ${time}`,
  depLoading: "جارٍ تحميل المغادرات …",
  noDepartures: "لا توجد مغادرات.",
  mapFail: "تعذّر تحميل الخريطة. البحث عن الرحلات يعمل مع ذلك.",
  mapWin: "للتكبير اضغط Ctrl مع التمرير",
  mapMac: "للتكبير اضغط ⌘ مع التمرير",
  mapMobile: "حرّك الخريطة بإصبعين",
  kind: { stop: "محطة", place: "مكان", address: "عنوان" },
  mode: {
    BUS: "حافلة",
    TRAM: "ترام",
    SUBWAY: "مترو (U-Bahn)",
    SUBURBAN: "قطار المدينة (S-Bahn)",
    METRO: "قطار المدينة (S-Bahn)",
    RAIL: "قطار",
    REGIONAL_RAIL: "قطار",
    REGIONAL_FAST_RAIL: "قطار",
    HIGHSPEED_RAIL: "قطار المسافات الطويلة",
    LONG_DISTANCE: "قطار المسافات الطويلة",
    NIGHT_RAIL: "قطار ليلي",
    ODM: "حافلة عند الطلب",
    COACH: "حافلة المسافات الطويلة",
    FERRY: "عبّارة",
  },
  houseNumberMissing: (no) => `لم نجد رقم البيت ${no}. نستخدم:`,
  err: {
    offline: "لا يوجد اتصال بخدمة المواعيد. تحقق من الإنترنت.",
    busy: "خدمة المواعيد مشغولة جدًا الآن. حاول مرة أخرى بعد دقيقة.",
    http: (status) => `خدمة المواعيد تُبلغ عن خطأ (${status}).`,
    other: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    needFrom: "اكتب البداية.",
    needTo: "اكتب الوجهة.",
    needTime: "اكتب التاريخ والوقت.",
    notFound: (text) => `لم نجد «${text}». تحقق من الشارع ورقم البيت والمدينة.`,
  },
  footDisclaimer:
    "المعلومات بدون ضمان. هذا ليس عرضًا رسميًا من شركة نقل. التأخيرات تظهر فقط إذا قدّمتها شركة النقل.",
  footTimetable: "بيانات المواعيد:",
  footSources: "مصادر البيانات",
  footMap: "الخريطة:",
  footData: "البيانات",
  footOsm: "المساهمون في OpenStreetMap",
  footSource: "الشيفرة المصدرية",
  footSourcePending: "الشيفرة المصدرية (الرابط لاحقًا)",
  footContact: "اتصل بنا",
  imprint: "بيانات الناشر",
  privacy: "حماية البيانات",
  draft: "مسودة، تحتاج إلى مراجعة",
  notFoundTitle: "الصفحة غير موجودة",
  notFoundText: "هذه الصفحة غير موجودة.",
};

export const DICT: Record<Lang, Dict> = { de, en, ar };

export function problemText(t: Dict, p: Problem): string {
  switch (p.k) {
    case "http":
      return t.err.http(p.status);
    case "notFound":
      return t.err.notFound(p.text);
    default:
      return t.err[p.k];
  }
}

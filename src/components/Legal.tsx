import { DICT, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface Section {
  h: string;
  p: string[];
  links?: { label: string; url: string }[];
}

function Owner() {
  return (
    <address lang="de">
      {SITE.ownerName}
      <br />
      {SITE.ownerAddress.map((line) => (
        <span key={line}>
          {line}
          <br />
        </span>
      ))}
    </address>
  );
}

function Contact({ mail, phone }: { mail: string; phone: string }) {
  return (
    <p>
      {mail}: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      <br />
      {phone}: <bdi dir="auto">{SITE.phone}</bdi>
    </p>
  );
}

function Sections({ list }: { list: Section[] }) {
  return (
    <>
      {list.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((x) => (
            <p key={x}>{x}</p>
          ))}
          {s.links?.map((link) => <p key={link.url}><a href={link.url}>{link.label}</a></p>)}
        </section>
      ))}
    </>
  );
}

const IMPRINT: Record<Lang, { provider: string; contact: string; mail: string; phone: string; responsible: string; rest: Section[] }> = {
  de: {
    provider: "Angaben gemäß § 5 DDG",
    contact: "Kontakt",
    mail: "E-Mail",
    phone: "Telefon",
    responsible: "Verantwortlich für den Inhalt",
    rest: [
      {
        h: "Art des Angebots",
        p: [
          "Diese Website ist ein nicht kommerzielles Angebot. Sie zeigt keine Werbung und hat keine Bezahlfunktion. Der Quellcode ist offen.",
          "Sie ist kein offizielles Angebot eines Verkehrsunternehmens oder Verkehrsverbunds.",
        ],
      },
      {
        h: "Haftung für Inhalte",
        p: [
          "Alle Angaben sind ohne Gewähr. Die Fahrplandaten stammen von Transitous, die Kartendaten von OpenStreetMap. Für Richtigkeit, Vollständigkeit und Aktualität wird keine Haftung übernommen. Verspätungen erscheinen nur, wenn der Betreiber sie liefert.",
        ],
      },
    ],
  },
  en: {
    provider: "Information according to § 5 DDG (German Digital Services Act)",
    contact: "Contact",
    mail: "Email",
    phone: "Phone",
    responsible: "Responsible for the content",
    rest: [
      {
        h: "Type of service",
        p: [
          "This website is a non-commercial service. It shows no ads and has no payment function. The source code is open.",
          "It is not an official service of any transit operator or transit association.",
        ],
      },
      {
        h: "Liability for content",
        p: [
          "All information is provided without guarantee. Timetable data comes from Transitous, map data from OpenStreetMap. No liability is accepted for accuracy, completeness, or timeliness. Delays appear only when the operator provides them.",
        ],
      },
    ],
  },
  ar: {
    provider: "البيانات حسب المادة 5 من قانون الخدمات الرقمية الألماني (DDG)",
    contact: "الاتصال",
    mail: "البريد الإلكتروني",
    phone: "الهاتف",
    responsible: "المسؤول عن المحتوى",
    rest: [
      {
        h: "نوع الخدمة",
        p: [
          "هذا الموقع خدمة غير تجارية. لا يعرض إعلانات ولا يحتوي على وظيفة دفع. الشيفرة المصدرية مفتوحة.",
          "هذا الموقع ليس عرضًا رسميًا من شركة نقل أو اتحاد نقل.",
        ],
      },
      {
        h: "المسؤولية عن المحتوى",
        p: [
          "كل المعلومات بدون ضمان. بيانات المواعيد من Transitous وبيانات الخريطة من OpenStreetMap. لا نتحمل مسؤولية عن صحة المعلومات أو اكتمالها أو حداثتها. التأخيرات تظهر فقط إذا قدّمتها شركة النقل.",
        ],
      },
    ],
  },
};

export function Imprint({ lang }: { lang: Lang }) {
  const t = DICT[lang];
  const c = IMPRINT[lang];
  return (
    <main className="hf-wrap hf-legal">
      <h1>{t.imprint}</h1>
      <section>
        <h2>{c.provider}</h2>
        <Owner />
      </section>
      <section>
        <h2>{c.contact}</h2>
        <Contact mail={c.mail} phone={c.phone} />
      </section>
      <section>
        <h2>{c.responsible}</h2>
        <Owner />
      </section>
      <Sections list={c.rest} />
    </main>
  );
}

const PRIVACY: Record<Lang, { controller: string; mail: string; phone: string; rest: Section[] }> = {
  de: {
    controller: "Verantwortlicher",
    mail: "E-Mail",
    phone: "Telefon",
    rest: [
      {
        h: "Überblick",
        p: [
          "Diese Website kommt ohne Anmeldung und ohne eigene Datenbank aus. Schriften und Programmteile liefert die Website selbst aus. Für den Betrieb und die Besucherstatistik wird Lovable genutzt; Fahrplan- und Kartenabfragen gehen an die unten genannten Dienste.",
        ],
      },
      {
        h: "Aufruf der Website",
        p: [
          "Die Website wird über Lovable bereitgestellt. Beim Aufruf werden technisch notwendige Daten, insbesondere Ihre IP-Adresse, verarbeitet, um die Seiten auszuliefern. Unser Hosting-Anbieter setzt ein technisch notwendiges Cookie. Es stellt sicher, dass jede geladene Seite aus derselben Version der Website stammt. Es enthält keine Informationen über Sie und läuft innerhalb von 7 Tagen ab.",
        ],
      },
      {
        h: "Adresssuche, Verbindungen, Haltestellen und Abfahrten (Transitous)",
        p: [
          "Für Adressvorschläge, Verbindungen, Haltestellen und Abfahrten fragt Ihr Browser direkt den Dienst Transitous ab (api.transitous.org). Dabei gehen die eingegebenen Adressen, die Koordinaten von Start und Ziel, gegebenenfalls Ihr Standort und Ihre IP-Adresse an Transitous. Der Browser nennt Transitous außerdem die Adresse dieser Website (Referer).",
          "Abfragen starten nur, wenn Sie tippen oder klicken. Es gibt keine automatische Aktualisierung.",
        ],
      },
      {
        h: "Mein Standort",
        p: [
          "Ihr Standort wird nur abgefragt, wenn Sie auf „Mein Standort“ klicken und der Abfrage im Browser zustimmen. Er wird als Start an Transitous gesendet und nicht auf einem Server dieser Website gespeichert.",
        ],
      },
      {
        h: "Karte (OpenFreeMap)",
        p: [
          "Die Karte lädt ihre Kartenbilder, Schriften und Symbole von OpenFreeMap (tiles.openfreemap.org). Dabei geht Ihre IP-Adresse an OpenFreeMap.",
        ],
      },
      {
        h: "Speicherung in Ihrem Browser",
        p: [
          "Gespeicherte Orte, die gewählte Sortierung und die gewählte Sprache liegen nur im Speicher Ihres Browsers (localStorage). Sie werden nicht übertragen. Sie können sie auf der Website oder in den Einstellungen des Browsers löschen.",
        ],
      },
      {
        h: "Rechtsgrundlage",
        p: [
          "Die Verarbeitung erfolgt nach Art. 6 Abs. 1 Buchst. f DSGVO. Das berechtigte Interesse ist, die von Ihnen gewünschte Fahrplanauskunft bereitzustellen.",
        ],
      },
      {
        h: "Ihre Rechte",
        p: [
          "Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren.",
        ],
      },
    ],
  },
  en: {
    controller: "Controller",
    mail: "Email",
    phone: "Phone",
    rest: [
      {
        h: "Overview",
        p: [
          "This website works without sign-up and without its own database. It serves its own fonts and program code. Lovable provides hosting and visitor analytics; timetable and map requests go to the services described below.",
        ],
      },
      {
        h: "Visiting the website",
        p: [
          "Lovable hosts this website. When you visit, technically necessary data, mainly your IP address, is processed to deliver the pages. Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.",
        ],
      },
      {
        h: "Address search, connections, stops, and departures (Transitous)",
        p: [
          "For address suggestions, connections, stops, and departures, your browser contacts the Transitous service directly (api.transitous.org). The addresses you enter, the coordinates of start and destination, your location if you share it, and your IP address are sent to Transitous. Your browser also tells Transitous the address of this website (referrer).",
          "Requests start only when you type or click. There is no automatic refresh.",
        ],
      },
      {
        h: "My location",
        p: [
          "Your location is requested only when you click “My location” and allow it in your browser. It is sent to Transitous as the start and is not stored on any server of this website.",
        ],
      },
      {
        h: "Map (OpenFreeMap)",
        p: [
          "The map loads its map images, fonts, and symbols from OpenFreeMap (tiles.openfreemap.org). Your IP address is sent to OpenFreeMap.",
        ],
      },
      {
        h: "Storage in your browser",
        p: [
          "Saved places, the chosen sort order, and the chosen language are stored only in your browser (localStorage). They are not transmitted. You can delete them on the website or in your browser settings.",
        ],
      },
      {
        h: "Legal basis",
        p: [
          "Processing is based on Art. 6(1)(f) GDPR. The legitimate interest is to provide the timetable information you request.",
        ],
      },
      {
        h: "Your rights",
        p: [
          "You have the right to access, rectification, erasure, restriction of processing, data portability, and objection. You can also complain to a data protection supervisory authority.",
        ],
      },
    ],
  },
  ar: {
    controller: "المسؤول عن البيانات",
    mail: "البريد الإلكتروني",
    phone: "الهاتف",
    rest: [
      {
        h: "نظرة عامة",
        p: [
          "هذا الموقع يعمل بدون تسجيل وبدون قاعدة بيانات خاصة به. يقدّم الموقع الخطوط والبرامج بنفسه. توفّر Lovable الاستضافة وإحصاءات الزيارات، وتُرسل طلبات المواعيد والخرائط إلى الخدمات المذكورة أدناه.",
        ],
      },
      {
        h: "زيارة الموقع",
        p: [
          "تستضيف Lovable هذا الموقع. عند الزيارة تُعالج بيانات ضرورية تقنيًا، خاصة عنوان IP، لعرض الصفحات. يضع مزوّد الاستضافة ملف تعريف ارتباط ضروريًا لضمان أن تأتي جميع الصفحات التي تحمّلها من النسخة نفسها من الموقع. لا يحتوي على معلومات عنك وتنتهي صلاحيته خلال 7 أيام.",
        ],
      },
      {
        h: "البحث عن العناوين والرحلات والمحطات والمغادرات (Transitous)",
        p: [
          "لاقتراح العناوين وعرض الرحلات والمحطات والمغادرات يتصل متصفحك مباشرة بخدمة Transitous (api.transitous.org). تُرسل إلى Transitous العناوين التي تكتبها، وإحداثيات البداية والوجهة، وموقعك إذا سمحت به، وعنوان IP. المتصفح يخبر Transitous أيضًا بعنوان هذا الموقع (Referer).",
          "الطلبات تبدأ فقط عندما تكتب أو تضغط. لا يوجد تحديث تلقائي.",
        ],
      },
      {
        h: "موقعي",
        p: [
          "نطلب موقعك فقط عندما تضغط على «موقعي» وتوافق في المتصفح. يُرسل الموقع إلى Transitous كبداية ولا يُحفظ على أي خادم لهذا الموقع.",
        ],
      },
      {
        h: "الخريطة (OpenFreeMap)",
        p: [
          "الخريطة تحمّل صورها وخطوطها ورموزها من OpenFreeMap (tiles.openfreemap.org). يُرسل عنوان IP إلى OpenFreeMap.",
        ],
      },
      {
        h: "الحفظ في متصفحك",
        p: [
          "الأماكن المحفوظة والترتيب المختار واللغة المختارة تُحفظ في متصفحك فقط (localStorage). لا تُرسل إلى أي مكان. يمكنك حذفها في الموقع أو في إعدادات المتصفح.",
        ],
      },
      {
        h: "الأساس القانوني",
        p: [
          "تتم المعالجة حسب المادة 6 الفقرة 1 الحرف (f) من اللائحة العامة لحماية البيانات (DSGVO). المصلحة المشروعة هي تقديم معلومات المواعيد التي تطلبها.",
        ],
      },
      {
        h: "حقوقك",
        p: [
          "لك الحق في الاطلاع على بياناتك وتصحيحها وحذفها وتقييد معالجتها ونقلها والاعتراض على معالجتها. يمكنك أيضًا تقديم شكوى إلى هيئة حماية البيانات.",
        ],
      },
    ],
  },
};

const SERVICE_NOTICES: Record<Lang, Section[]> = {
  de: [
    { h: "Besucherstatistik (Lovable)", p: [
      "Lovables Besucherstatistik verwendet keine Cookies, speichert nichts auf Ihrem Gerät, bewahrt keine IP-Adressen auf und identifiziert Besucher nicht.",
      "Erfasst werden besuchte Seiten, Herkunft der Besucher, Land, Browser, Betriebssystem, Gerätetyp, Aufenthaltsdauer, Ladegeschwindigkeit und Fehler sowie Klicks auf Schaltflächen und Links. Detaillierte Daten werden 90 Tage aufbewahrt, tägliche Zusammenfassungen ein Jahr.",
      "Wir erfassen Klicks und andere Aktionen für jeden Besucher, außer wenn Ihr Browser ein Global-Privacy-Control-Signal sendet. Grundlegende Besuchsstatistiken zählen wir für jeden Besucher: besuchte Seiten, Aufenthaltsdauer, Ladegeschwindigkeit und Fehler. Dies verwendet keine Cookies und identifiziert Sie nicht.",
      "Lovable erhebt diese Daten für uns. Lovables Datenschutzerklärung erläutert den Umgang damit."
    ], links: [{ label: "Lovables Datenschutzerklärung", url: "https://lovable.dev/privacy" }] },
    { h: "Datenschutzhinweise der Fahrplan- und Kartendienste", p: [
      "Transitous speichert IP-Adresse, Anfragezeit, angefragte URL und Browserkennung zur Fehlerbehebung und Missbrauchsabwehr für bis zu 2 Tage. Die URL kann Ihre Suchbegriffe, Start- und Zielorte und Reiseoptionen enthalten.",
      "OpenFreeMap empfängt bei Kartenabrufen technische Anfragedaten. Zugriffsprotokolle enthalten keine IP-Adressen; Fehler- und Sicherheitsprotokolle können IP-Adressen enthalten. Routinemäßige Protokolle werden nach 7 Tagen gelöscht, bei Sicherheitsvorfällen spätestens nach 30 Tagen."
    ], links: [{ label: "Datenschutz bei Transitous", url: "https://transitous.org/privacy/" }, { label: "Datenschutz bei OpenFreeMap", url: "https://openfreemap.org/privacy/" }] }
  ],
  en: [
    { h: "Visitor analytics (Lovable)", p: [
      "Lovable's analytics uses no cookies, stores nothing on your device, does not keep IP addresses, and does not identify visitors.",
      "It records pages visited, where visitors came from, their country, browser, operating system and device type, time on page, page speed and errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.",
      "We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and does not identify you.",
      "Lovable collects this data for us. Lovable's privacy policy explains how it handles it."
    ], links: [{ label: "Lovable's privacy policy", url: "https://lovable.dev/privacy" }] },
    { h: "Timetable and map service privacy policies", p: [
      "Transitous stores your IP address, request time, requested URL and browser identifier for debugging and abuse prevention for up to 2 days. The URL may contain your search terms, start and destination, and travel options.",
      "OpenFreeMap receives technical request data when maps load. Access logs contain no IP addresses; error and security logs may contain them. Routine logs are deleted after 7 days, and security incident logs after at most 30 days."
    ], links: [{ label: "Transitous privacy policy", url: "https://transitous.org/privacy/" }, { label: "OpenFreeMap privacy policy", url: "https://openfreemap.org/privacy/" }] }
  ],
  ar: [
    { h: "إحصاءات الزيارات (Lovable)", p: [
      "لا تستخدم إحصاءات Lovable ملفات تعريف الارتباط، ولا تحفظ شيئًا على جهازك، ولا تحتفظ بعناوين IP، ولا تحدّد هوية الزائر.",
      "تُسجّل الصفحات التي تزورها ومصدر الزيارة والبلد والمتصفح ونظام التشغيل ونوع الجهاز ومدة الزيارة وسرعة تحميل الصفحات والأخطاء والنقرات على الأزرار والروابط. تُحفظ البيانات التفصيلية 90 يومًا والملخصات اليومية سنة واحدة.",
      "نسجّل النقرات والإجراءات لكل زائر إلا إذا أرسل متصفحه إشارة Global Privacy Control. نحصي إحصاءات الزيارة الأساسية لكل زائر: الصفحات ومدة الزيارة وسرعة التحميل والأخطاء. لا يستخدم ذلك ملفات تعريف الارتباط ولا يحدّد هويتك.",
      "تجمع Lovable هذه البيانات لنا. توضّح سياسة خصوصية Lovable كيفية التعامل معها."
    ], links: [{ label: "سياسة خصوصية Lovable", url: "https://lovable.dev/privacy" }] },
    { h: "خصوصية خدمات المواعيد والخرائط", p: [
      "تحتفظ Transitous بعنوان IP ووقت الطلب والرابط المطلوب ومعرّف المتصفح لإصلاح الأخطاء ومنع إساءة الاستخدام لمدة تصل إلى يومين. قد يحتوي الرابط على كلمات البحث ونقطة البداية والوجهة وخيارات الرحلة.",
      "تستقبل OpenFreeMap بيانات تقنية عند تحميل الخرائط. لا تحتوي سجلات الوصول على عناوين IP، لكن سجلات الأخطاء والأمان قد تحتوي عليها. تُحذف السجلات العادية بعد 7 أيام، وسجلات حوادث الأمان بعد 30 يومًا كحد أقصى."
    ], links: [{ label: "خصوصية Transitous", url: "https://transitous.org/privacy/" }, { label: "خصوصية OpenFreeMap", url: "https://openfreemap.org/privacy/" }] }
  ]
};

export function Privacy({ lang }: { lang: Lang }) {
  const t = DICT[lang];
  const c = PRIVACY[lang];
  return (
    <main className="hf-wrap hf-legal">
      <h1>{t.privacy}</h1>
      <section>
        <h2>{c.controller}</h2>
        <Owner />
        <Contact mail={c.mail} phone={c.phone} />
      </section>
      <Sections list={c.rest} />
      <Sections list={SERVICE_NOTICES[lang]} />
    </main>
  );
}

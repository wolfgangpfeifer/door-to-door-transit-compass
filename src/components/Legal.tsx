import { DICT, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

interface Section {
  h: string;
  p: string[];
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
      <p className="hf-draft">{t.draft}</p>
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
          "Diese Website kommt ohne Anmeldung, ohne Datenbank, ohne Cookies, ohne Tracking und ohne Analyse-Dienste aus. Schriften und Programmteile liefert die Website selbst aus.",
        ],
      },
      {
        h: "Aufruf der Website",
        p: [
          "Beim Aufruf verarbeitet der Hosting-Anbieter technisch notwendige Daten, vor allem die IP-Adresse, um die Seiten auszuliefern. [Noch zu prüfen: Name des Hosting-Anbieters und Speicherdauer der Protokolle.]",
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
          "Die Verarbeitung erfolgt nach Art. 6 Abs. 1 Buchst. f DSGVO. Das berechtigte Interesse ist, die von Ihnen gewünschte Fahrplanauskunft bereitzustellen. [Noch zu prüfen.]",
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
          "This website works without sign-up, without a database, without cookies, without tracking, and without analytics services. The website serves its own fonts and program code.",
        ],
      },
      {
        h: "Visiting the website",
        p: [
          "When you visit, the hosting provider processes technically necessary data, mainly your IP address, to deliver the pages. [Still to be reviewed: name of the hosting provider and how long logs are kept.]",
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
          "Processing is based on Art. 6(1)(f) GDPR. The legitimate interest is to provide the timetable information you request. [Still to be reviewed.]",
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
          "هذا الموقع يعمل بدون تسجيل، بدون قاعدة بيانات، بدون ملفات تعريف الارتباط (Cookies)، بدون تتبّع وبدون خدمات تحليل. الموقع يقدّم الخطوط والبرامج بنفسه.",
        ],
      },
      {
        h: "زيارة الموقع",
        p: [
          "عند زيارة الموقع يعالج مزوّد الاستضافة بيانات ضرورية تقنيًا، خاصة عنوان IP، لعرض الصفحات. [يحتاج إلى مراجعة: اسم مزوّد الاستضافة ومدة حفظ السجلات.]",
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
          "تتم المعالجة حسب المادة 6 الفقرة 1 الحرف (f) من اللائحة العامة لحماية البيانات (DSGVO). المصلحة المشروعة هي تقديم معلومات المواعيد التي تطلبها. [يحتاج إلى مراجعة.]",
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

export function Privacy({ lang }: { lang: Lang }) {
  const t = DICT[lang];
  const c = PRIVACY[lang];
  return (
    <main className="hf-wrap hf-legal">
      <h1>{t.privacy}</h1>
      <p className="hf-draft">{t.draft}</p>
      <section>
        <h2>{c.controller}</h2>
        <Owner />
        <Contact mail={c.mail} phone={c.phone} />
      </section>
      <Sections list={c.rest} />
    </main>
  );
}

import { mediaFile } from "../utils/assets.js";
import { storage } from "../services/account.js";
import {
  React,
  IconBell,
  IconBookOpen,
  IconCalendarDays,
  IconCalendarPlus,
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconClapperboard,
  IconDownload,
  IconHouse,
  IconMoon,
  IconPalette,
  IconSearch,
  IconSettings,
  IconShare2,
  IconType,
  IconUsers,
  jsxRuntime,
} from "../vendor/icons.js";
import { normalizeArabic, arabicNumber } from "../utils/format.js";
import { Modal } from "./shared.js";
import { Tajweed } from "./tajweed.js";
import { ah, reciters, lh } from "../services/reciters.js";
var fg = [
  [`home`, `الرئيسية`, IconHouse],
  [`quran`, `المصحف`, IconBookOpen],
  [`plan`, `خطة الحفظ`, IconCalendarDays],
  [`content`, `المحتوى`, IconClapperboard],
  [`community`, `المجتمع`, IconUsers],
];
function Brand({ onHome: onHome }) {
  return jsxRuntime.jsxs(`a`, {
    className: `brand row`,
    href: `#home`,
    "aria-label": `رِفقة`,
    onClick: onHome,
    children: [
      jsxRuntime.jsx(`img`, {
        src: mediaFile(`/logo.svg`),
        alt: ``,
      }),
      jsxRuntime.jsx(`span`, {
        children: `رِفْقَة`,
      }),
    ],
  });
}
function Navigation({ active: active, onHome: onHome }) {
  return jsxRuntime.jsx(`nav`, {
    "aria-label": `أقسام رِفقة`,
    children: fg.map(([n, r, i]) =>
      jsxRuntime.jsxs(
        `a`,
        {
          className: active === n ? `selected` : ``,
          "aria-current": active === n ? `page` : void 0,
          href: `#` + n,
          onClick: n === `home` ? onHome : void 0,
          children: [jsxRuntime.jsx(i, {}), r],
        },
        n,
      ),
    ),
  });
}
function usePreference(e, t) {
  let [n, r] = React.useState(() => storage.read(e, t));
  return [
    n,
    (t) => {
      (r(t), storage.setItem(e, JSON.stringify(t)));
    },
  ];
}
function useReaderPreferences() {
  let [e, t] = usePreference(`mushaf-reciter`, `alafasy`),
    [n, r] = usePreference(`mushaf-clock`, !0),
    [i, a] = usePreference(`mushaf-heavy`, !1),
    [o, s] = usePreference(`mushaf-two`, !0),
    [c, l] = usePreference(`mushaf-tajweed`, !1),
    [u, d] = usePreference(`pageZoom`, 100),
    [f, p] = usePreference(`mushaf-speed`, 1),
    [m, h] = usePreference(`mushaf-gap`, 0),
    [g, _] = usePreference(`repeat`, 1);
  return {
    speed: f,
    setSpeed: p,
    gap: m,
    setGap: h,
    reciter: lh(e),
    setReciter: t,
    clock: n,
    setClock: r,
    heavy: i,
    setHeavy: a,
    two: o,
    setTwo: s,
    tajweed: c,
    setTajweed: l,
    zoom: u,
    resizePage: d,
    repeat: g,
    setRepeat: _,
  };
}
var _g = [
  [`auto`, `لون التطبيق`, `var(--tint)`],
  [`white`, `أبيض`, `#fff`],
  [`cream`, `ورقي`, `#f9f1dc`],
  [`slate`, `رمادي`, `#282c30`],
  [`black`, `أسود`, `#000`],
];
function Switch({ label: label, on: on, change: change }) {
  return jsxRuntime.jsxs(`button`, {
    type: `button`,
    role: `switch`,
    "aria-checked": on,
    onClick: () => change(!on),
    children: [label, jsxRuntime.jsx(`i`, {})],
  });
}
function Reminder({ go: go }) {
  let [t, n] = React.useState(storage.getItem(`dailyTime`) || `07:00`);
  return jsxRuntime.jsxs(`div`, {
    className: `subMenu`,
    children: [
      jsxRuntime.jsxs(`button`, {
        onClick: () => go(`plan`),
        children: [jsxRuntime.jsx(IconBookOpen, {}), `خطة الحفظ والورد`],
      }),
      jsxRuntime.jsxs(`label`, {
        children: [
          `وقت الورد اليومي`,
          jsxRuntime.jsx(`input`, {
            type: `time`,
            value: t,
            onChange: (e) => n(e.target.value),
          }),
        ],
      }),
      jsxRuntime.jsxs(`button`, {
        disabled: !t,
        onClick: function () {
          storage.setItem(`dailyTime`, t);
          let e = new Date();
          (e.setHours(...t.split(`:`).map(Number), 0, 0),
            +e < Date.now() && e.setDate(e.getDate() + 1));
          function n(e) {
            return e.toISOString().replace(/[-:]/g, ``).split(`.`)[0];
          }
          let r = new Date(e.getTime() - e.getTimezoneOffset() * 6e4),
            i = [
              `BEGIN:VCALENDAR`,
              `VERSION:2.0`,
              `PRODID:-//Rifqa//Wird//AR`,
              `BEGIN:VEVENT`,
              `UID:daily-wird@rifqa`,
              `DTSTAMP:` + n(new Date()) + `Z`,
              `DTSTART:` + n(r),
              `DURATION:PT15M`,
              `SUMMARY:رِفقة • وِرد القرآن`,
              `RRULE:FREQ=DAILY`,
              `URL:` + location.origin + location.pathname + `#plan`,
              `BEGIN:VALARM`,
              `ACTION:DISPLAY`,
              `DESCRIPTION:حان وقت وِردك`,
              `TRIGGER:PT0M`,
              `END:VALARM`,
              `END:VEVENT`,
              `END:VCALENDAR`,
              ``,
            ].join(`\r
`),
            a = document.createElement(`a`);
          ((a.href = URL.createObjectURL(
            new Blob([i], {
              type: `text/calendar;charset=utf-8`,
            }),
          )),
            (a.download = `rifqa.ics`),
            a.click(),
            setTimeout(() => URL.revokeObjectURL(a.href), 3e3));
        },
        children: [jsxRuntime.jsx(IconCalendarPlus, {}), `تنزيل تذكير للتقويم`],
      }),
      jsxRuntime.jsx(`small`, {
        children: `افتح الملف وأضفه إلى تقويم جهازك لتلقي التذكير يوميًا.`,
      }),
    ],
  });
}
function Settings({
  close: close,
  paper: paper,
  setPaper: setPaper,
  heavy: heavy,
  setHeavy: setHeavy,
  clock: clock,
  setClock: setClock,
  two: two,
  setTwo: setTwo,
  tajweed: tajweed,
  setTajweed: setTajweed,
  zoom: zoom,
  resizePage: resizePage,
  s: surahNumber,
  a: verseNumber,
  read: read,
  go: go,
  audioUrl: audioUrl,
  reciter: reciter,
  setReciter: setReciter,
  chapter: chapter,
  site: site,
  active: active,
  dark: dark,
  darkSet: darkSet,
  repeat: repeat,
  setRepeat: setRepeat,
}) {
  let [E, D] = React.useState(``),
    [O, k] = React.useState(``),
    A =
      location.href.split(`#`)[0] + `#read/` + surahNumber + `/` + verseNumber,
    j = (e, t, n) =>
      jsxRuntime.jsxs(`button`, {
        "aria-expanded": E === e,
        onClick: () => D(E === e ? `` : e),
        children: [
          jsxRuntime.jsx(t, {}),
          n,
          jsxRuntime.jsx(IconChevronDown, {
            className: `end`,
          }),
        ],
      }),
    te = jsxRuntime.jsx(`section`, {
      className: `destinations`,
      children: fg.map(([t, n, r]) =>
        jsxRuntime.jsxs(
          `button`,
          {
            "aria-current": active === t ? `page` : void 0,
            onClick: () => {
              (close(), go(t));
            },
            children: [
              jsxRuntime.jsx(r, {}),
              t === `quran` ? `فهرس المصحف` : n,
              jsxRuntime.jsx(IconChevronLeft, {
                className: `end`,
              }),
            ],
          },
          t,
        ),
      ),
    });
  return jsxRuntime.jsxs(Modal, {
    cls: `readerDrawer`,
    title: site ? `قائمة رِفقة` : `قائمة المصحف`,
    heading: jsxRuntime.jsxs(`span`, {
      className: `brand row`,
      children: [
        jsxRuntime.jsx(`img`, {
          src: mediaFile(`/logo.svg`),
          alt: ``,
        }),
        jsxRuntime.jsx(`span`, {
          children: `رِفْقَة`,
        }),
      ],
    }),
    close: close,
    children: [
      site && te,
      jsxRuntime.jsxs(`section`, {
        className: `appearance`,
        children: [
          jsxRuntime.jsx(`h3`, {
            children: `المظهر والقراءة`,
          }),
          jsxRuntime.jsx(Switch, {
            label: jsxRuntime.jsxs(jsxRuntime.Fragment, {
              children: [jsxRuntime.jsx(IconMoon, {}), `الوضع الليلي`],
            }),
            on: dark,
            change: darkSet,
          }),
          jsxRuntime.jsxs(`div`, {
            className: `paperLabel`,
            children: [
              jsxRuntime.jsx(IconPalette, {}),
              `الموقع والمصحف`,
              jsxRuntime.jsx(`small`, {
                children: _g.find((e) => e[0] === paper)?.[1],
              }),
            ],
          }),
          jsxRuntime.jsx(`div`, {
            className: `papers`,
            children: _g.map(([e, r, i]) =>
              jsxRuntime.jsx(
                `button`,
                {
                  "aria-label": r,
                  title: r,
                  "aria-pressed": e === paper,
                  onClick: () => setPaper(e),
                  style: {
                    background: i,
                  },
                  children:
                    e === `auto`
                      ? jsxRuntime.jsx(`img`, {
                          src: mediaFile(`/logo.svg`),
                          alt: ``,
                        })
                      : e === paper &&
                        jsxRuntime.jsx(IconCheck, {
                          style: {
                            color:
                              e === `cream` || e === `white`
                                ? `#195d41`
                                : `#95dda2`,
                          },
                        }),
                },
                e,
              ),
            ),
          }),
          j(`font`, IconType, `تخصيص الخط`),
          E === `font` &&
            jsxRuntime.jsxs(`div`, {
              className: `subMenu`,
              children: [
                jsxRuntime.jsxs(`label`, {
                  children: [
                    `تكبير الصفحة · `,
                    arabicNumber(zoom),
                    `٪`,
                    jsxRuntime.jsx(`input`, {
                      type: `range`,
                      min: `100`,
                      max: `180`,
                      step: `10`,
                      value: zoom,
                      onChange: (e) => resizePage(+e.target.value),
                    }),
                  ],
                }),
                tajweed
                  ? jsxRuntime.jsx(`small`, {
                      children: `يتاح الخط الأثقل عند إيقاف تلوين حروف التجويد.`,
                    })
                  : jsxRuntime.jsx(Switch, {
                      label: `خط أثقل`,
                      on: heavy,
                      change: setHeavy,
                    }),
                jsxRuntime.jsx(`button`, {
                  onClick: () => {
                    (setHeavy(!1), resizePage(100));
                  },
                  children: `استعادة الحجم الأصلي`,
                }),
              ],
            }),
          jsxRuntime.jsx(Tajweed, {
            tajweed: tajweed,
            setTajweed: setTajweed,
          }),
          site &&
            jsxRuntime.jsxs(`button`, {
              onClick: () => {
                (close(), read(surahNumber, verseNumber));
              },
              children: [jsxRuntime.jsx(IconBookOpen, {}), `مصحف المدينة`],
            }),
          j(`plan`, IconBell, `التنبيهات والورد`),
          E === `plan` &&
            jsxRuntime.jsx(Reminder, {
              go: go,
            }),
          j(`settings`, IconSettings, `إعدادات وتخصيص`),
          E === `settings` &&
            jsxRuntime.jsxs(`div`, {
              className: `subMenu`,
              children: [
                jsxRuntime.jsx(Switch, {
                  label: `إظهار الساعة`,
                  on: clock,
                  change: setClock,
                }),
                jsxRuntime.jsx(Switch, {
                  label: `صفحتان عند ملء شاشة واسعة`,
                  on: two,
                  change: setTwo,
                }),
                jsxRuntime.jsxs(`label`, {
                  children: [
                    `تكرار التلاوة`,
                    jsxRuntime.jsx(`select`, {
                      value: repeat,
                      onChange: (e) => setRepeat(+e.target.value),
                      children: [1, 2, 3, 5, 7, 10, 20].map((e) =>
                        jsxRuntime.jsxs(
                          `option`,
                          {
                            value: e,
                            children: [arabicNumber(e), `×`],
                          },
                          e,
                        ),
                      ),
                    }),
                  ],
                }),
              ],
            }),
        ],
      }),
      jsxRuntime.jsxs(`section`, {
        children: [
          jsxRuntime.jsxs(`h3`, {
            children: [
              site ? `من وِرد اليوم` : `الآية المحددة`,
              ` · `,
              chapter,
              ` `,
              arabicNumber(verseNumber),
            ],
          }),
          jsxRuntime.jsxs(`label`, {
            className: `chooseVoice`,
            children: [
              `القارئ`,
              jsxRuntime.jsx(`select`, {
                value: reciter,
                onChange: (e) => setReciter(e.target.value),
                children: Object.entries(reciters).map(([e, [t]]) =>
                  jsxRuntime.jsx(
                    `option`,
                    {
                      value: e,
                      children: t,
                    },
                    e,
                  ),
                ),
              }),
            ],
          }),
          jsxRuntime.jsxs(`button`, {
            onClick: async function () {
              try {
                let e = await fetch(audioUrl);
                if (!e.ok) throw Error();
                let t = document.createElement(`a`);
                ((t.download =
                  reciter + `-` + surahNumber + `-` + verseNumber + `.mp3`),
                  (t.href = URL.createObjectURL(await e.blob())),
                  t.click(),
                  setTimeout(() => URL.revokeObjectURL(t.href), 5e3));
              } catch {
                k(`افتح التلاوة واحفظها من متصفحك`);
              }
            },
            children: [
              jsxRuntime.jsx(IconDownload, {}),
              ah(reciter)
                ? `تحميل تلاوة السورة كاملة`
                : `تحميل تلاوة الآية ` + arabicNumber(verseNumber),
            ],
          }),
          O.includes(`التلاوة`) &&
            jsxRuntime.jsx(`a`, {
              href: audioUrl,
              target: `_blank`,
              rel: `noreferrer`,
              children: O,
            }),
          jsxRuntime.jsxs(`button`, {
            onClick: async function () {
              try {
                navigator.share
                  ? await navigator.share({
                      title: `رِفقة • القرآن الكريم`,
                      url: A,
                    })
                  : (await navigator.clipboard.writeText(A),
                    k(`نُسخ رابط الآية`));
              } catch (e) {
                e.name !== `AbortError` && k(A);
              }
            },
            children: [jsxRuntime.jsx(IconShare2, {}), `مشاركة الآية`],
          }),
          O &&
            !O.includes(`التلاوة`) &&
            jsxRuntime.jsx(`small`, {
              children: O,
            }),
        ],
      }),
      !site && te,
    ],
  });
}
function VerseSearch({ book: book, q: chapters, read: read, close: close }) {
  let [i, a] = React.useState(``),
    o = normalizeArabic(i),
    s = [];
  if (o) {
    for (let n of book.verses)
      if (
        (n &&
          (normalizeArabic(n.text).includes(o) ||
            normalizeArabic(chapters[n.s - 1].name) === o) &&
          s.push(n),
        s.length === 50)
      )
        break;
  }
  return jsxRuntime.jsx(Modal, {
    title: `البحث في المصحف`,
    close: close,
    children: jsxRuntime.jsxs(`div`, {
      className: `stack verseResults`,
      children: [
        jsxRuntime.jsxs(`label`, {
          children: [
            `كلمة من آية أو اسم سورة`,
            jsxRuntime.jsx(`input`, {
              type: `search`,
              placeholder: `اكتب للبحث…`,
              value: i,
              onChange: (e) => a(e.target.value),
            }),
          ],
        }),
        o &&
          !s.length &&
          jsxRuntime.jsx(`small`, {
            children: `لم نجد نتائج مطابقة`,
          }),
        s.map((e) =>
          jsxRuntime.jsxs(
            `button`,
            {
              onClick: () => {
                (close(), read(e.s, e.a));
              },
              children: [
                jsxRuntime.jsxs(`small`, {
                  children: [
                    jsxRuntime.jsx(IconSearch, {
                      size: 14,
                    }),
                    ` `,
                    chapters[e.s - 1].name,
                    ` · الآية `,
                    arabicNumber(e.a),
                    ` · صفحة `,
                    arabicNumber(e.page),
                  ],
                }),
                e.text,
              ],
            },
            e.key,
          ),
        ),
        s.length === 50 &&
          jsxRuntime.jsx(`small`, {
            children: `تظهر أول ٥٠ نتيجة، أضف كلمات لتضييق البحث.`,
          }),
      ],
    }),
  });
}
export { Brand, Navigation, useReaderPreferences, Settings, VerseSearch };

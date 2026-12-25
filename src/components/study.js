import { unpackData } from "../utils/assets.js";
import {
  React,
  IconBookOpenText,
  IconBookOpen,
  IconBookmark,
  IconChevronLeft,
  IconChevronRight,
  IconCopyCheck,
  IconCopy,
  IconExternalLink,
  IconEyeOff,
  IconEye,
  IconLayers,
  IconListChecks,
  IconPlay,
  IconRefreshCw,
  IconShare2,
  IconSprout,
  IconZoomIn,
  IconZoomOut,
  jsxRuntime,
} from "../vendor/icons.js";
import { normalizeArabic, arabicNumber, dateKey } from "../utils/format.js";
import { IconButton, Modal } from "./shared.js";
import { Rating } from "../pages/review.js";
function eg(e) {
  if (!Number.isInteger(e) || e < 1 || e > 604)
    throw RangeError(`رقم الصفحة خارج المصحف`);
  let t = e + 8;
  return {
    image:
      `https://archive.org/download/quran_20200418/page/n` + t + `_w1100.jpg`,
    reader:
      `https://archive.org/details/quran_20200418/page/n` + t + `/mode/1up`,
    pdf:
      `https://files.quranpedia.net/pdf-viewer/web/viewer.html?file=https://files.quranpedia.net/attachments/documents/BOOK_20206_1.pdf#page=` +
      (t + 1),
  };
}
var tg = [
  [`stops`, `الوقفات`],
  [`actions`, `المعاني والعمل`],
  [`sheet`, `الصفحة كاملة`],
];
function Reflection({ page: page, view: view, setView: setView }) {
  let [r, i] = React.useState(!1),
    [a, o] = React.useState(`loading`),
    [s, c] = React.useState(0),
    l = eg(page),
    u = `القرآن تدبّر وعمل · صفحة ` + arabicNumber(page);
  return jsxRuntime.jsxs(`section`, {
    className: `tadabbur`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `tadTitle row between`,
        children: [
          jsxRuntime.jsxs(`b`, {
            children: [`صفحة `, arabicNumber(page), ` من الكتاب`],
          }),
          jsxRuntime.jsxs(`a`, {
            className: `link`,
            href: l.reader,
            target: `_blank`,
            rel: `noreferrer`,
            children: [`فتح الأصل `, jsxRuntime.jsx(IconExternalLink, {})],
          }),
        ],
      }),
      jsxRuntime.jsx(`p`, {
        children: `وقفات هذه الصفحة وأعمالها تخصّ مجموعة آيات، وقد لا تَرِد وقفة مستقلة لكل آية.`,
      }),
      jsxRuntime.jsxs(`div`, {
        className: `tadViews`,
        children: [
          tg.map(([e, r]) =>
            jsxRuntime.jsx(
              `button`,
              {
                "aria-pressed": view === e,
                onClick: () => {
                  (setView(e), i(!1));
                },
                children: r,
              },
              e,
            ),
          ),
          jsxRuntime.jsx(IconButton, {
            label: r ? `تصغير الكتاب` : `تكبير الكتاب`,
            disabled: a !== `ready`,
            onClick: () => i(!r),
            children: r
              ? jsxRuntime.jsx(IconZoomOut, {})
              : jsxRuntime.jsx(IconZoomIn, {}),
          }),
        ],
      }),
      a === `loading` &&
        jsxRuntime.jsx(`div`, {
          className: `tadWaiting`,
          role: `status`,
          children: `جارٍ تحميل صفحة الكتاب…`,
        }),
      a === `error`
        ? jsxRuntime.jsxs(`div`, {
            className: `tadWaiting`,
            role: `alert`,
            children: [
              jsxRuntime.jsx(`p`, {
                children: `تعذّر تحميل صفحة الكتاب. تحقّق من اتصالك أو افتحها في الموسوعة القرآنية.`,
              }),
              jsxRuntime.jsxs(`div`, {
                className: `row`,
                children: [
                  jsxRuntime.jsxs(`button`, {
                    className: `link`,
                    onClick: () => {
                      (o(`loading`), c(s + 1));
                    },
                    children: [
                      jsxRuntime.jsx(IconRefreshCw, {}),
                      `إعادة المحاولة`,
                    ],
                  }),
                  jsxRuntime.jsxs(`a`, {
                    href: l.pdf,
                    target: `_blank`,
                    rel: `noreferrer`,
                    className: `link`,
                    children: [
                      `الموسوعة `,
                      jsxRuntime.jsx(IconExternalLink, {}),
                    ],
                  }),
                ],
              }),
            ],
          })
        : jsxRuntime.jsx(
            `div`,
            {
              className: `tadWindow` + (r ? ` zoomed` : ``),
              hidden: a !== `ready`,
              children: jsxRuntime.jsx(`div`, {
                className:
                  `tadImage ` + view + (page % 2 ? ` oddLeaf` : ` evenLeaf`),
                children: jsxRuntime.jsx(`img`, {
                  src: l.image,
                  referrerPolicy: `no-referrer`,
                  alt: u + ` · ` + tg.find((e) => e[0] === view)[1],
                  onLoad: () => o(`ready`),
                  onError: () => o(`error`),
                }),
              }),
            },
            view + r + s,
          ),
      jsxRuntime.jsx(`small`, {
        children: `القرآن تدبّر وعمل · مركز المنهاج · الطبعة الخامسة · أرشيف الإنترنت`,
      }),
    ],
  });
}
var rg = new Set([
  `1:4`,
  `1:5`,
  `2:5`,
  `2:7`,
  `2:10`,
  `2:16`,
  `2:20`,
  `2:22`,
  `2:25`,
  `2:29`,
]);
function ig(e, t) {
  let { start: n, end: r, lines: i } = e.pages[t - 1],
    a = new Map();
  for (let e of i.filter(Array.isArray)) {
    let t = e.reduce((e, [t, n]) => e + n.length, 0);
    for (let [n, r] of e) a.set(n, (a.get(n) || 0) + r.length / t);
  }
  let o = [],
    s = n,
    c = 0;
  for (let i = n; i <= r; i++) {
    let n = e.verses[i],
      l = e.verses[i + 1];
    ((c += a.get(i)),
      (i === r ||
        n.s !== l.s ||
        rg.has(n.key) ||
        (t > 3 &&
          ((c >= 3.2 && i + 1 !== r) || c + a.get(i + 1) > 5 || i - s >= 5))) &&
        (o.push({
          begin: s,
          end: i,
          color: o.length % 5,
        }),
        (s = i + 1),
        (c = 0)));
  }
  return o;
}
var ag = new WeakMap();
function og(e, t) {
  if (!ag.has(e)) {
    let t = new Map();
    (e.verses.forEach((e, n) => {
      if (!e) return;
      let r = normalizeArabic(e.text).split(/\s+/).filter(Boolean);
      for (let e = 2; e <= Math.min(6, r.length); e++) {
        let i = r.slice(0, e).join(` `);
        (t.has(i) || t.set(i, []), t.get(i).push(n));
      }
    }),
      ag.set(e, t));
  }
  let n = normalizeArabic(e.verses[t].text).split(/\s+/).filter(Boolean);
  for (let r = Math.min(6, n.length); r >= 2; r--) {
    let i = ag.get(e).get(n.slice(0, r).join(` `));
    if (i?.length > 1) return i.filter((e) => e !== t);
  }
  return [];
}
var sg,
  cg = (e, t = 3) => {
    let n = e.replace(/^۞\s*/, ``).split(/\s+/);
    return n.slice(0, t).join(` `) + (n.length > t ? `…` : ``);
  };
function Commentary({ index: index, full = !1 }) {
  let [n, r] = React.useState(null),
    [i, a] = React.useState(0),
    [o, s] = React.useState(!1);
  (React.useEffect(() => {
    let e = !0;
    return (
      (sg ||= unpackData(`muyassar`).catch((e) => {
        throw ((sg = null), e);
      }))
        .then((t) => {
          e && r(t);
        })
        .catch(() => {
          e && r(!1);
        }),
      () => {
        e = !1;
      }
    );
  }, [i]),
    React.useEffect(() => s(!1), [index]));
  let c = n?.[index - 1];
  return jsxRuntime.jsx(jsxRuntime.Fragment, {
    children: c
      ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
          children: [
            jsxRuntime.jsx(`p`, {
              children:
                full || o || c.length <= 195
                  ? c
                  : c.slice(0, c.lastIndexOf(` `, 190)) + `…`,
            }),
            !full &&
              c.length > 195 &&
              jsxRuntime.jsx(`button`, {
                onClick: () => s(!o),
                className: `link`,
                children: o ? `عرض أقل` : `التفسير كاملًا`,
              }),
          ],
        })
      : n === !1
        ? jsxRuntime.jsx(`button`, {
            className: `link`,
            onClick: () => {
              (r(null), a(i + 1));
            },
            children: `تعذّر تحميل التفسير، أعد المحاولة`,
          })
        : jsxRuntime.jsx(`small`, {
            children: `جارٍ تحميل التفسير…`,
          }),
  });
}
function VersePanel({
  book: book,
  q: chapters,
  start: start,
  close: close,
  read: read,
  p: progress,
  update: update,
  listen: listen,
  print: print,
}) {
  let [l, u] = React.useState(start),
    [d, f] = React.useState(`tafsir`),
    [p, m] = React.useState(`stops`),
    h = d === `tadabbur`,
    g = book.verses[l],
    [_, v] = React.useState(``),
    y = g.s + `:` + g.a,
    b = progress.saved.includes(y),
    x = `سورة ` + chapters[g.s - 1].name + ` · الآية ` + arabicNumber(g.a),
    S = d === `similar` ? og(book, l) : [];
  React.useEffect(() => v(``), [l]);
  async function C(e) {
    let t = g.text + ` — ` + x;
    try {
      e && navigator.share
        ? await navigator.share({
            text: t,
          })
        : (await navigator.clipboard.writeText(t), v(`نُسخت الآية`));
    } catch (e) {
      e.name !== `AbortError` && v(`تعذّر النسخ، حدّد نص الآية لنسخه`);
    }
  }
  return jsxRuntime.jsxs(Modal, {
    title: x,
    heading: jsxRuntime.jsxs(jsxRuntime.Fragment, {
      children: [jsxRuntime.jsx(IconBookOpenText, {}), x],
    }),
    cls: `tafsirDialog ayahSheet`,
    close: close,
    children: [
      jsxRuntime.jsxs(
        `div`,
        {
          className: `meaningScroll`,
          "aria-live": `polite`,
          children: [
            jsxRuntime.jsx(`div`, {
              className: `versePanel`,
              children: jsxRuntime.jsx(`p`, {
                children: g.text,
              }),
            }),
            jsxRuntime.jsxs(`div`, {
              className: `ayahActions`,
              children: [
                print &&
                  jsxRuntime.jsxs(`button`, {
                    onClick: () => {
                      (close(), listen(l));
                    },
                    children: [jsxRuntime.jsx(IconPlay, {}), `اسمع من هنا`],
                  }),
                jsxRuntime.jsxs(`button`, {
                  "aria-pressed": b,
                  onClick: () =>
                    update({
                      saved: b
                        ? progress.saved.filter((e) => e !== y)
                        : [y, ...progress.saved],
                    }),
                  children: [
                    jsxRuntime.jsx(IconBookmark, {
                      fill: b ? `currentColor` : `none`,
                    }),
                    b ? `محفوظة` : `علامة`,
                  ],
                }),
                jsxRuntime.jsxs(`button`, {
                  onClick: () => C(!1),
                  children: [jsxRuntime.jsx(IconCopy, {}), `نسخ`],
                }),
                jsxRuntime.jsxs(`button`, {
                  onClick: () => C(!0),
                  children: [jsxRuntime.jsx(IconShare2, {}), `مشاركة`],
                }),
              ],
            }),
            _ &&
              jsxRuntime.jsx(`small`, {
                children: _,
              }),
            jsxRuntime.jsx(Rating, {
              p: progress,
              id: y,
              update: (e) =>
                update({
                  ...e,
                  marks: {
                    ...progress.marks,
                    [y]: progress.marks[y] || dateKey(),
                  },
                }),
            }),
            jsxRuntime.jsx(`div`, {
              className: `ayahTabs`,
              children: [
                [`tafsir`, `التفسير`, IconBookOpen],
                [`tadabbur`, `تدبّر وعمل`, IconSprout],
                [`similar`, `المتشابهات`, IconLayers],
              ].map(([e, t, n]) =>
                jsxRuntime.jsxs(
                  `button`,
                  {
                    "aria-pressed": d === e,
                    onClick: () => f(e),
                    children: [
                      jsxRuntime.jsx(n, {
                        size: 17,
                      }),
                      t,
                    ],
                  },
                  e,
                ),
              ),
            }),
            d === `similar`
              ? jsxRuntime.jsxs(`div`, {
                  children: [
                    !S.length &&
                      jsxRuntime.jsx(`p`, {
                        children: `لا توجد آيات أخرى تبدأ بالكلمات نفسها.`,
                      }),
                    S.map((n) => {
                      let r = book.verses[n];
                      return jsxRuntime.jsxs(
                        `button`,
                        {
                          className: `relatedVerse`,
                          onClick: () => u(n),
                          children: [
                            jsxRuntime.jsxs(`b`, {
                              children: [
                                chapters[r.s - 1].name,
                                ` · `,
                                arabicNumber(r.a),
                              ],
                            }),
                            ` `,
                            cg(r.text, 10),
                          ],
                        },
                        n,
                      );
                    }),
                  ],
                })
              : h
                ? jsxRuntime.jsx(Reflection, {
                    page: g.page,
                    view: p,
                    setView: m,
                  })
                : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                    children: [
                      jsxRuntime.jsx(Commentary, {
                        index: l,
                        full: !0,
                      }),
                      jsxRuntime.jsx(`small`, {
                        children: `التفسير الميسّر · مجمع الملك فهد لطباعة المصحف الشريف`,
                      }),
                    ],
                  }),
          ],
        },
        l,
      ),
      jsxRuntime.jsxs(`div`, {
        className: `row between tafsirNav`,
        children: [
          jsxRuntime.jsx(IconButton, {
            label: h ? `تدبّر الآية السابقة` : `تفسير الآية السابقة`,
            onClick: () => u(l - 1),
            disabled: l === 1,
            children: jsxRuntime.jsx(IconChevronRight, {}),
          }),
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: () => {
              (close(), read(g.s, g.a));
            },
            children: [
              jsxRuntime.jsx(IconBookOpen, {
                size: 17,
              }),
              `عرض في المصحف`,
            ],
          }),
          jsxRuntime.jsx(IconButton, {
            label: h ? `تدبّر الآية التالية` : `تفسير الآية التالية`,
            onClick: () => u(l + 1),
            disabled: l === book.verses.length - 1,
            children: jsxRuntime.jsx(IconChevronLeft, {}),
          }),
        ],
      }),
    ],
  });
}
function Study({
  book: book,
  q: chapters,
  index: index,
  groups: groups,
  current: current,
  practice: practice,
  togglePractice: togglePractice,
  choose: choose,
  read: read,
  hidden: hidden,
}) {
  let u = book.verses[index],
    d = og(book, index);
  return jsxRuntime.jsxs(`section`, {
    className: `study`,
    children: [
      jsxRuntime.jsxs(`h3`, {
        children: [jsxRuntime.jsx(IconListChecks, {}), `مقاطع الحفظ`],
      }),
      jsxRuntime.jsx(`div`, {
        className: `parts`,
        children: groups.map((n) => {
          let r = book.verses[n.begin],
            o = book.verses[n.end];
          return jsxRuntime.jsxs(
            `button`,
            {
              "aria-pressed": current === n,
              onClick: () => choose(n.begin),
              className: `part part` + n.color,
              children: [
                jsxRuntime.jsxs(`span`, {
                  children: [
                    chapters[r.s - 1].name,
                    ` `,
                    arabicNumber(r.a),
                    n.end === n.begin ? `` : ` – ` + arabicNumber(o.a),
                  ],
                }),
                jsxRuntime.jsx(`span`, {
                  className: `opening`,
                  children:
                    hidden || practice?.begin === n.begin
                      ? `•••`
                      : cg(r.text, 2),
                }),
              ],
            },
            n.begin,
          );
        }),
      }),
      jsxRuntime.jsxs(`button`, {
        className: `outline rehearse`,
        onClick: togglePractice,
        children: [
          practice
            ? jsxRuntime.jsx(IconEye, {})
            : jsxRuntime.jsx(IconEyeOff, {}),
          practice ? `إنهاء التسميع` : `تسميع المقطع`,
        ],
      }),
      (practice || hidden) &&
        jsxRuntime.jsx(`small`, {
          children: `اضغط على موضع الآية المخفية لكشفها بعد التسميع.`,
        }),
      !hidden &&
        !practice &&
        jsxRuntime.jsxs(jsxRuntime.Fragment, {
          children: [
            jsxRuntime.jsxs(`div`, {
              className: `explanation`,
              children: [
                jsxRuntime.jsxs(`h3`, {
                  children: [
                    jsxRuntime.jsx(IconBookOpenText, {}),
                    `التفسير الميسّر`,
                    ` `,
                    jsxRuntime.jsxs(`small`, {
                      children: [
                        chapters[u.s - 1].name,
                        ` · `,
                        arabicNumber(u.a),
                      ],
                    }),
                  ],
                }),
                jsxRuntime.jsx(Commentary, {
                  index: index,
                }),
              ],
            }),
            d.length > 0 &&
              jsxRuntime.jsxs(`div`, {
                className: `similar`,
                children: [
                  jsxRuntime.jsxs(`h3`, {
                    children: [
                      jsxRuntime.jsx(IconCopyCheck, {}),
                      `بدايات متشابهة`,
                    ],
                  }),
                  d.slice(0, 3).map((n) => {
                    let r = book.verses[n];
                    return jsxRuntime.jsxs(
                      `button`,
                      {
                        className: `match`,
                        onClick: () => read(r.s, r.a),
                        children: [
                          jsxRuntime.jsxs(`span`, {
                            children: [
                              jsxRuntime.jsxs(`small`, {
                                children: [
                                  chapters[r.s - 1].name,
                                  ` · `,
                                  arabicNumber(r.a),
                                ],
                              }),
                              jsxRuntime.jsx(`span`, {
                                className: `opening`,
                                children: cg(r.text, 7),
                              }),
                            ],
                          }),
                          jsxRuntime.jsx(IconChevronLeft, {
                            size: 17,
                          }),
                        ],
                      },
                      n,
                    );
                  }),
                ],
              }),
          ],
        }),
    ],
  });
}
export { ig, VersePanel, Study };

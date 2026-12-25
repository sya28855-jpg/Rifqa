import { fitLines } from "../utils/fit-lines.js";
import { TextPage } from "./text-page.js";
import { React, IconChevronsUpDown, jsxRuntime } from "../vendor/icons.js";
import { normalizeArabic, arabicNumber } from "../utils/format.js";
import { Modal } from "./shared.js";
import { dp } from "./tajweed.js";
import { layout } from "../data/layout.js";
import { Clock } from "../pages/home.js";
function Invocation({ art: art, text: text }) {
  return jsxRuntime.jsx(`div`, {
    className: `mLine invocation`,
    role: `img`,
    "aria-label": `بسم الله الرحمن الرحيم`,
    children: art
      ? jsxRuntime.jsx(`svg`, {
          "aria-hidden": `true`,
          viewBox: art.viewBox,
          style: {
            width: art.em + `em`,
          },
          children: jsxRuntime.jsx(`path`, {
            d: art.path,
            transform: `scale(1 -1)`,
            fill: `currentColor`,
          }),
        })
      : jsxRuntime.jsx(`span`, {
          dir: `rtl`,
          children: text,
        }),
  });
}
var xp = new Map(),
  Sp = new Map(),
  Cp = new Set();
function releaseFonts() {
  for (let [e, t] of Sp) {
    if (Sp.size <= 8) break;
    Cp.has(e) ||
      e === `title` ||
      (document.fonts.delete(t), Sp.delete(e), xp.delete(e));
  }
}
function requiredFonts({ font: font, lines: lines }, n, r) {
  return (
    r && (font = `T` + n),
    lines.some((e) => e.title) ? [font, `title`] : [font]
  );
}
function loadFont(e) {
  if (!xp.has(e)) {
    let t = e.startsWith(`T`)
        ? `tajweed/p` + e.slice(1)
        : e === `title`
          ? `QCF4_QBSML`
          : `QCF4_Hafs_` + e + `_W`,
      n = e.startsWith(`T`)
        ? `@tlawat/mushaf-fonts-qpc-v4-tajweed@1.20260912.0/fonts/p` +
          e.slice(1) +
          (e === `T328` ? `.woff` : `.woff2`)
        : `quran-qcf4@1.1.0/fonts-woff2/` + t + `.woff2`;
    async function r(t) {
      let r = await fetch(t + n, {
        signal: AbortSignal.timeout(15e3),
      });
      if (!r.ok) throw Error(`Font unavailable`);
      return new FontFace(`Madina` + e, await r.arrayBuffer()).load();
    }
    xp.set(
      e,
      r(`https://cdn.jsdelivr.net/npm/`)
        .catch(() => r(`https://unpkg.com/`))
        .then((t) => {
          (document.fonts.add(t), Sp.set(e, t), releaseFonts());
        })
        .catch((t) => {
          throw (xp.delete(e), t);
        }),
    );
  }
  return xp.get(e);
}
function PageJump({ page: page, turn: turn }) {
  let [n, r] = React.useState(!1),
    [i, a] = React.useState(``),
    o = Number(normalizeArabic(i));
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      jsxRuntime.jsxs(`button`, {
        className: `pageJump`,
        "aria-label": `صفحة ` + arabicNumber(page),
        onClick: () => {
          (a(arabicNumber(page)), r(!0));
        },
        children: [
          jsxRuntime.jsx(`span`, {
            children: `صفحة`,
          }),
          ` `,
          arabicNumber(page),
          jsxRuntime.jsx(IconChevronsUpDown, {
            size: 16,
          }),
        ],
      }),
      n &&
        jsxRuntime.jsx(Modal, {
          title: `الانتقال إلى صفحة`,
          close: () => r(!1),
          children: jsxRuntime.jsxs(`form`, {
            className: `stack`,
            onSubmit: (e) => {
              (e.preventDefault(),
                o > 0 && o <= 604 && Number.isInteger(o) && (r(!1), turn(o)));
            },
            children: [
              jsxRuntime.jsxs(`label`, {
                children: [
                  `رقم الصفحة من ١ إلى ٦٠٤`,
                  jsxRuntime.jsx(`input`, {
                    inputMode: `numeric`,
                    autoFocus: !0,
                    onFocus: (e) => e.target.select(),
                    value: i,
                    onChange: (e) =>
                      a(e.target.value.replace(/[^0-9٠-٩]/g, ``)),
                    maxLength: 3,
                    required: !0,
                  }),
                ],
              }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                disabled: !Number.isInteger(o) || o < 1 || o > 604,
                children: `انتقال`,
              }),
            ],
          }),
        }),
    ],
  });
}
var tm =
  `الأول،الثاني،الثالث،الرابع،الخامس،السادس،السابع،الثامن،التاسع،العاشر،الحادي عشر،الثاني عشر،الثالث عشر،الرابع عشر،الخامس عشر،السادس عشر،السابع عشر،الثامن عشر،التاسع عشر،العشرون،الحادي والعشرون،الثاني والعشرون،الثالث والعشرون،الرابع والعشرون،الخامس والعشرون،السادس والعشرون،السابع والعشرون،الثامن والعشرون،التاسع والعشرون،الثلاثون`.split(
    `،`,
  );
function GlyphRun({
  glyphs: glyphs,
  positions: positions,
  offset: offset,
  progress: progress,
}) {
  return jsxRuntime.jsx(`bdo`, {
    "aria-hidden": `true`,
    dir: `rtl`,
    children: Array.from(glyphs, (e, i) => {
      let a = positions?.[offset + i] ?? offset + i,
        o =
          progress &&
          (a < progress.matched || progress.done
            ? `heard`
            : progress.active && a === progress.matched
              ? `next`
              : `later`);
      return jsxRuntime.jsx(
        `span`,
        {
          className: `qcfWord`,
          "data-step": o,
          "data-mask": progress?.hide && o !== `heard` ? `` : void 0,
          children: e,
        },
        i,
      );
    }),
  });
}
function padGlyphs(e, t) {
  let n = document.createElement(`canvas`).getContext(`2d`);
  if (n) {
    ((n.font = `128px ` + t), (n.direction = `rtl`), (n.textAlign = `left`));
    for (let t of e.querySelectorAll(`.qcfWord`)) {
      let e = n.measureText(t.textContent),
        r = Math.max(0, e.actualBoundingBoxLeft),
        i = Math.max(0, e.actualBoundingBoxRight - e.width);
      (r && (t.style.paddingLeft = r / 128 + `em`),
        i && (t.style.paddingRight = i / 128 + `em`));
    }
  }
}
function Folio({
  tracking = !1,
  listening = !1,
  openSurahs: openSurahs,
  showChapter: showChapter,
  book: book,
  q: chapters,
  p: progress,
  index: index,
  selectVerse: selectVerse,
  stepVerse: stepVerse,
  rehearsal: rehearsal,
  hidden: hidden,
  revealed: revealed,
  reveal: reveal,
  turn: turn,
  zoom: zoom,
  tajweed: tajweed,
  practice: practice,
  clock: clock,
  neighbor: neighbor,
  spread: spread,
}) {
  let x = book.verses[index].page;
  function S(e) {
    turn(spread ? (x % 2 ? x : x - 1) + e * 2 : x + e);
  }
  let C = book.pages[x - 1],
    { lines: w, start: T, end: ee } = C,
    E = `Madina` + (tajweed ? `T` + x : C.font),
    D = x < 3,
    [O, k] = React.useState(() =>
      requiredFonts(C, x, tajweed).every((e) => Sp.has(e))
        ? `ready`
        : `loading`,
    ),
    [A, j] = React.useState(0),
    te = React.useRef(null),
    ne = React.useRef(null);
  (React.useEffect(() => {
    let e = !0,
      t = requiredFonts(C, x, tajweed);
    return (
      t.forEach((e) => Cp.add(e)),
      Promise.all(t.map(loadFont))
        .then(() => {
          e && k(`ready`);
        })
        .catch(() => {
          e && k(`error`);
        }),
      () => {
        (t.forEach((e) => Cp.delete(e)), (e = !1));
      }
    );
  }, [x, A, tajweed]),
    React.useEffect(() => {
      if (neighbor || O !== `ready` || navigator.connection?.saveData) return;
      let e = [];
      (index <= T + 1 && x > 1 && e.push(x - 1),
        index >= ee - 1 && x < book.pages.length && e.push(x + 1));
      for (let t of e.flatMap((e) =>
        requiredFonts(book.pages[e - 1], e, tajweed),
      ))
        loadFont(t).catch(() => {});
    }, [index, O, neighbor, tajweed]),
    React.useLayoutEffect(() => {
      let e = te.current;
      if (!e || O !== `ready`) return;
      padGlyphs(e, E);
      function t() {
        fitLines(e);
      }
      t();
      let n = new ResizeObserver(t);
      return (n.observe(e), () => n.disconnect());
    }, [O, x, zoom, tajweed, spread, E, !!rehearsal]),
    React.useLayoutEffect(() => {
      if (neighbor || O !== `ready`) return;
      let e = te.current?.querySelector(`#ayah-` + index);
      if (!e) return;
      let t = e.closest(`.folioScroll`).getBoundingClientRect(),
        n = e.getBoundingClientRect();
      (n.top < t.top ||
        n.bottom > t.bottom ||
        n.left < t.left ||
        n.right > t.right) &&
        e.scrollIntoView({
          block: `center`,
          inline: `nearest`,
          behavior: matchMedia(`(prefers-reduced-motion: reduce)`).matches
            ? `instant`
            : `smooth`,
        });
    }, [index, O, neighbor, zoom, !!rehearsal]),
    React.useLayoutEffect(() => {
      !rehearsal?.training ||
        O !== `ready` ||
        zoom <= 100 ||
        te.current?.querySelector(`[data-step="next"]`)?.scrollIntoView({
          block: `nearest`,
          inline: `nearest`,
        });
    }, [O, rehearsal?.training, rehearsal?.current, rehearsal?.matched, zoom]),
    React.useEffect(() => {
      if (neighbor || rehearsal) return;
      function e(e) {
        e.target.matches(`input,select,textarea`) ||
          document.querySelector(`dialog[open]`) ||
          e.ctrlKey ||
          e.altKey ||
          e.metaKey ||
          (e.key === `ArrowLeft` && x < 604 && S(1),
          e.key === `ArrowRight` && x > 1 && S(-1),
          zoom !== 100 ||
            e.shiftKey ||
            (e.key !== `ArrowUp` && e.key !== `ArrowDown`) ||
            (e.preventDefault(), stepVerse(e.key === `ArrowUp` ? -1 : 1)));
      }
      return (
        addEventListener(`keydown`, e),
        () => removeEventListener(`keydown`, e)
      );
    }, [x, turn, neighbor, stepVerse, zoom, !!rehearsal]));
  let re = React.useRef(null);
  function M() {
    re.current && (clearTimeout(re.current.timer), (re.current.cancelled = !0));
  }
  React.useEffect(
    () => (
      window.addEventListener(`blur`, M),
      () => {
        (M(), window.removeEventListener(`blur`, M));
      }
    ),
    [x, !!rehearsal],
  );
  function ie(e, t) {
    if ((M(), !e.isPrimary || e.button !== 0)) return;
    let { clientX: n, clientY: r } = e,
      i = setTimeout(() => {
        (M(), (ne.current = null), t());
      }, 550);
    re.current = {
      clientX: n,
      clientY: r,
      timer: i,
      cancelled: !1,
    };
  }
  function ae(e) {
    let t = re.current;
    t && Math.hypot(e.clientX - t.clientX, e.clientY - t.clientY) > 10 && M();
  }
  let oe = (e) => {
      e.touches.length > 1 && M();
      let t = e.touches[0];
      ne.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
    },
    se = (e) => {
      if (!ne.current || zoom > 100 || window.visualViewport?.scale > 1) return;
      let [t, n] = ne.current,
        r = e.changedTouches[0],
        i = r.clientX - t;
      ((ne.current = null),
        Math.abs(i) > 65 &&
          Math.abs(i) > Math.abs(r.clientY - n) * 2 &&
          S(i > 0 ? 1 : -1));
    },
    ce = book.verses[T],
    le = new Set(),
    ue = new Map();
  return jsxRuntime.jsx(`div`, {
    "data-neighbor": neighbor || void 0,
    className: `folioScroll ` + (x % 2 ? `odd` : `even`),
    onTouchStart: rehearsal ? void 0 : oe,
    onTouchEnd: rehearsal ? void 0 : se,
    children:
      O === "error" && !rehearsal
        ? jsxRuntime.jsx(TextPage, {
            book: book,
            chapters: chapters,
            start: T,
            end: ee,
            index: index,
            neighbor: neighbor,
            playing: listening,
            select: selectVerse,
            concealed: (number) =>
              (hidden ||
                (practice &&
                  number >= practice.begin &&
                  number <= practice.end)) &&
              !revealed.includes(number),
            reveal: (number) => reveal([...revealed, number]),
            hold: ie,
            move: ae,
            cancel: M,
            release: () => clearTimeout(re.current?.timer),
            wasCancelled: () => re.current?.cancelled,
            retry: () => {
              k("loading");
              j(A + 1);
            },
          })
        : jsxRuntime.jsxs(`div`, {
            className: `folio`,
            style: {
              "--lines": w.length,
              "--ornaments": D ? "36cqw" : "0px",
              width: zoom + `%`,
              height: zoom + `%`,
            },
            "aria-label": `صفحة ` + arabicNumber(x),
            children: [
              jsxRuntime.jsxs(`div`, {
                className: `folioHead`,
                children: [
                  jsxRuntime.jsxs(`button`, {
                    className: `surahName`,
                    disabled: !!rehearsal,
                    onClick: openSurahs,
                    children: [`سورة `, chapters[ce.s - 1].name, ` ⌄`],
                  }),
                  jsxRuntime.jsxs(`span`, {
                    children: [`الجزء `, tm[ce.juz - 1]],
                  }),
                ],
              }),
              jsxRuntime.jsxs(`div`, {
                className: `gilding ` + (D ? `illuminated` : ``),
                children: [
                  D &&
                    jsxRuntime.jsx(`div`, {
                      className: `crown`,
                    }),
                  tajweed &&
                    jsxRuntime.jsx(`style`, {
                      children: (function (e) {
                        return [1, 2].map((t) => {
                          let n = t === 1 ? `#132f29` : `#f5f5e9`,
                            r = dp.flatMap((e) =>
                              e[0].map((n) => n + ` ` + e[t]),
                            );
                          return (
                            `@font-palette-values --` +
                            e +
                            t +
                            ` {font-family:` +
                            e +
                            `;base-palette:0;override-colors:0 ` +
                            n +
                            `,10 #457763,11 #b18b41,12 #f6edda,13 #133c2d,14 transparent,` +
                            r.join(`,`) +
                            `;}`
                          );
                        }).join(`
`);
                      })(E),
                    }),
                  jsxRuntime.jsx(`div`, {
                    ref: te,
                    className: `folioLines` + (tajweed ? ` tajInk` : ``),
                    style: {
                      "--script": E,
                      "--day-ink": `--` + E + 1,
                      "--night-ink": `--` + E + 2,
                    },
                    children:
                      O === `ready`
                        ? w.map((n, l) =>
                            n.title
                              ? jsxRuntime.jsx(
                                  `button`,
                                  {
                                    type: `button`,
                                    className: `chapterBand`,
                                    disabled: !!rehearsal,
                                    onClick: () => showChapter(n.title),
                                    children: jsxRuntime.jsx(`span`, {
                                      role: `img`,
                                      "aria-label":
                                        `سورة ` + chapters[n.title - 1].name,
                                      children: String.fromCodePoint(
                                        61696 + n.title - 1,
                                      ),
                                    }),
                                  },
                                  l,
                                )
                              : n.intro
                                ? jsxRuntime.jsx(
                                    Invocation,
                                    {
                                      art: book.invocations?.[n.intro],
                                      text: chapters[1].intro,
                                    },
                                    l,
                                  )
                                : jsxRuntime.jsx(
                                    `div`,
                                    {
                                      className: `mLine`,
                                      children: jsxRuntime.jsx(`div`, {
                                        className: `ink`,
                                        children: n.map(([n, r, l]) => {
                                          let h = tajweed ? l : r,
                                            v = !le.has(n);
                                          le.add(n);
                                          let b = book.verses[n],
                                            S =
                                              (hidden ||
                                                (practice &&
                                                  n >= practice.begin &&
                                                  n <= practice.end)) &&
                                              !revealed.includes(n),
                                            C =
                                              chapters[b.s - 1].name +
                                              `، الآية ` +
                                              arabicNumber(b.a);
                                          if (rehearsal?.training) {
                                            let e = ue.get(n) || 0;
                                            ue.set(n, e + h.length);
                                            let t = rehearsal.current === n,
                                              r =
                                                n < rehearsal.current ||
                                                (t && rehearsal.done),
                                              i =
                                                rehearsal.training ===
                                                  `memory` && !r,
                                              a = {
                                                active: t,
                                                done: r,
                                                hide: i,
                                                matched: t
                                                  ? rehearsal.matched
                                                  : 0,
                                              };
                                            return jsxRuntime.jsx(
                                              `span`,
                                              {
                                                id: v ? `ayah-` + n : void 0,
                                                role: `img`,
                                                "aria-label": v
                                                  ? C +
                                                    (i
                                                      ? ` مخفية`
                                                      : ` ` + b.text)
                                                  : void 0,
                                                "aria-hidden": !v,
                                                "data-recited": `yes`,
                                                "data-active": t || void 0,
                                                className: `glyphs guided`,
                                                children: jsxRuntime.jsx(
                                                  GlyphRun,
                                                  {
                                                    glyphs: h,
                                                    positions:
                                                      layout[n]?.[+!!tajweed],
                                                    offset: e,
                                                    progress: a,
                                                  },
                                                ),
                                              },
                                              n,
                                            );
                                          }
                                          if (rehearsal) {
                                            let e = rehearsal.only
                                                ? n !== rehearsal.only ||
                                                  rehearsal.show
                                                : n < T + rehearsal.completed,
                                              t = rehearsal.only
                                                ? n === rehearsal.only
                                                : n === T + rehearsal.completed;
                                            return jsxRuntime.jsx(
                                              `span`,
                                              {
                                                id: v ? `ayah-` + n : void 0,
                                                "data-recited": e
                                                  ? `yes`
                                                  : t
                                                    ? `current`
                                                    : `hidden`,
                                                role: `img`,
                                                "aria-hidden": !v,
                                                "aria-label": v
                                                  ? C +
                                                    (e
                                                      ? ` ` + b.text
                                                      : ` مخفية`)
                                                  : void 0,
                                                className:
                                                  `glyphs` +
                                                  (rehearsal.only === n
                                                    ? ` chosen`
                                                    : ``),
                                                children: jsxRuntime.jsx(
                                                  GlyphRun,
                                                  {
                                                    glyphs: h,
                                                  },
                                                ),
                                              },
                                              n,
                                            );
                                          }
                                          function w() {
                                            if (listening)
                                              return selectVerse(n, !1, !0);
                                            (S && reveal([...revealed, n]),
                                              selectVerse(n, !!S));
                                          }
                                          return jsxRuntime.jsx(
                                            `span`,
                                            {
                                              id: v ? `ayah-` + n : void 0,
                                              "data-verse": b.key,
                                              role: v ? `button` : void 0,
                                              tabIndex: v ? 0 : void 0,
                                              "aria-haspopup":
                                                !listening && !S && v
                                                  ? `dialog`
                                                  : void 0,
                                              "aria-hidden": !v,
                                              "aria-label": v
                                                ? listening
                                                  ? `اضغط مطولًا للاستماع من ` +
                                                    C
                                                  : S
                                                    ? `كشف ` + C
                                                    : `تفسير ` +
                                                      C +
                                                      ` ` +
                                                      b.text
                                                : void 0,
                                              "aria-pressed": v
                                                ? index === n
                                                : void 0,
                                              className:
                                                `glyphs ` +
                                                (tracking &&
                                                !neighbor &&
                                                n === index
                                                  ? `chosen `
                                                  : ``) +
                                                (S ? `covered ` : ``) +
                                                (progress.marks[b.key]
                                                  ? `known`
                                                  : ``),
                                              onKeyDown: (e) => {
                                                (e.key === `Enter` ||
                                                  e.key === ` `) &&
                                                  (e.preventDefault(), w());
                                              },
                                              title: listening
                                                ? `اضغط مطوّلًا للاستماع من هنا`
                                                : S
                                                  ? void 0
                                                  : `اضغط مطوّلًا لعرض التفسير`,
                                              style: {
                                                WebkitTouchCallout: `none`,
                                                userSelect: `none`,
                                              },
                                              onContextMenu: (e) =>
                                                e.preventDefault(),
                                              onPointerDown: (e) => ie(e, w),
                                              onPointerMove: ae,
                                              onPointerCancel: M,
                                              onPointerLeave: (e) => {
                                                e.buttons && M();
                                              },
                                              onPointerUp: () =>
                                                clearTimeout(re.current?.timer),
                                              onClick: (e) => {
                                                if (!listening) {
                                                  if (e.detail === 0)
                                                    return w();
                                                  re.current?.cancelled ||
                                                    (S
                                                      ? w()
                                                      : neighbor
                                                        ? turn(x)
                                                        : selectVerse(n, !0));
                                                }
                                              },
                                              children: jsxRuntime.jsx(
                                                GlyphRun,
                                                {
                                                  glyphs: h,
                                                },
                                              ),
                                            },
                                            n,
                                          );
                                        }),
                                      }),
                                    },
                                    l,
                                  ),
                          )
                        : jsxRuntime.jsx(`div`, {
                            className: `pending`,
                            children:
                              O === `error`
                                ? jsxRuntime.jsx(`button`, {
                                    onClick: () => {
                                      (k(`loading`), j(A + 1));
                                    },
                                    children: `تعذّر تحميل الخط، اضغط لإعادة المحاولة`,
                                  })
                                : `جارٍ تجهيز الصفحة…`,
                          }),
                  }),
                  D &&
                    jsxRuntime.jsx(`div`, {
                      className: `crown lower`,
                    }),
                ],
              }),
              jsxRuntime.jsxs(`div`, {
                className: `folioFoot`,
                children: [
                  clock && jsxRuntime.jsx(Clock, {}),
                  jsxRuntime.jsx(`span`, {
                    children: arabicNumber(x),
                  }),
                ],
              }),
            ],
          }),
  });
}
export { PageJump, Folio };

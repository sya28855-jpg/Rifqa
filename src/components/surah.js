import {
  React,
  IconBookOpen,
  IconChevronLeft,
  IconChevronRight,
  IconPlay,
  jsxRuntime,
} from "../vendor/icons.js";
import { normalizeArabic, arabicNumber } from "../utils/format.js";
import { IconButton, Modal } from "./shared.js";
import { surahSummaries } from "../pages/library.js";
function SurahInfo({
  q: chapters,
  book: book,
  number: number,
  close: close,
  start: start,
  jump: jump,
}) {
  let [o, s] = React.useState(number),
    c = chapters[o - 1],
    l = c.verses.length,
    u = book.numbers.get(o + `:1`),
    d = book.numbers.get(o + `:` + l);
  return jsxRuntime.jsxs(Modal, {
    cls: `surahCard`,
    title: `عن السورة`,
    close: close,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `surahCrest`,
        children: [
          jsxRuntime.jsx(IconButton, {
            label: `السورة السابقة`,
            disabled: o === 1,
            onClick: () => s(o - 1),
            children: jsxRuntime.jsx(IconChevronRight, {}),
          }),
          jsxRuntime.jsxs(`h3`, {
            children: [`سورة `, c.name],
          }),
          jsxRuntime.jsx(IconButton, {
            label: `السورة التالية`,
            disabled: o === chapters.length,
            onClick: () => s(o + 1),
            children: jsxRuntime.jsx(IconChevronLeft, {}),
          }),
        ],
      }),
      jsxRuntime.jsxs(`dl`, {
        children: [
          jsxRuntime.jsxs(`div`, {
            children: [
              jsxRuntime.jsx(`dt`, {
                children: `ترتيبها`,
              }),
              jsxRuntime.jsx(`dd`, {
                children: arabicNumber(o),
              }),
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            children: [
              jsxRuntime.jsx(`dt`, {
                children: `نزولها`,
              }),
              jsxRuntime.jsx(`dd`, {
                children: c.meccan ? `مكيّة` : `مدنيّة`,
              }),
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            children: [
              jsxRuntime.jsx(`dt`, {
                children: `عدد آياتها`,
              }),
              jsxRuntime.jsx(`dd`, {
                children: arabicNumber(l),
              }),
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            children: [
              jsxRuntime.jsx(`dt`, {
                children: `أول صفحة`,
              }),
              jsxRuntime.jsx(`dd`, {
                children: arabicNumber(c.verses[0][1]),
              }),
            ],
          }),
        ],
      }),
      jsxRuntime.jsx(`h4`, {
        children: `عن اسم السورة`,
      }),
      jsxRuntime.jsx(`p`, {
        children: surahSummaries[o - 1],
      }),
      jsxRuntime.jsxs(`div`, {
        className: `surahActions`,
        children: [
          jsxRuntime.jsxs(`button`, {
            className: `primary`,
            onClick: () =>
              start({
                begin: u,
                end: d,
                times: 1,
                cycle: 1,
              }),
            children: [
              jsxRuntime.jsx(IconPlay, {
                size: 17,
              }),
              `استمع للسورة`,
            ],
          }),
          jsxRuntime.jsxs(`button`, {
            className: `outline`,
            onClick: () => jump(u),
            children: [
              jsxRuntime.jsx(IconBookOpen, {
                size: 17,
              }),
              `أول السورة`,
            ],
          }),
        ],
      }),
    ],
  });
}
function SurahList({
  q: chapters,
  current: current,
  jump: jump,
  close: close,
}) {
  let [i, a] = React.useState(``),
    o = normalizeArabic(i.trim());
  return jsxRuntime.jsxs(Modal, {
    title: `اختر السورة`,
    cls: `surahList`,
    close: close,
    children: [
      jsxRuntime.jsx(`input`, {
        type: `search`,
        placeholder: `اسم السورة أو رقمها`,
        "aria-label": `ابحث عن سورة`,
        value: i,
        onChange: (e) => a(e.target.value),
      }),
      jsxRuntime.jsx(`div`, {
        className: `surahRows`,
        children: chapters.map(({ name: e, verses: r }, a) => {
          let s = a + 1;
          return o &&
            !normalizeArabic(e).includes(o) &&
            ![String(s), arabicNumber(s)].includes(i.trim())
            ? null
            : jsxRuntime.jsxs(
                `button`,
                {
                  "aria-current": s === current,
                  onClick: () => jump(s),
                  children: [
                    jsxRuntime.jsx(`b`, {
                      children: arabicNumber(s),
                    }),
                    jsxRuntime.jsx(`strong`, {
                      children: e,
                    }),
                    jsxRuntime.jsxs(`small`, {
                      children: [`ص `, arabicNumber(r[0][1])],
                    }),
                  ],
                },
                s,
              );
        }),
      }),
    ],
  });
}
function PageSeek({ book: book, q: chapters, page: page, jump: jump }) {
  let [i, a] = React.useState(null),
    o = i ?? page,
    s = book.verses[book.pages[o - 1].start].s;
  function c(t) {
    let i = Number(t.currentTarget.value);
    (a(null), i !== page && jump(book.pages[i - 1].start));
  }
  return jsxRuntime.jsxs(`div`, {
    className: `pageSeek`,
    children: [
      i !== null &&
        jsxRuntime.jsxs(`output`, {
          children: [chapters[s - 1].name, ` · صفحة `, arabicNumber(o)],
        }),
      jsxRuntime.jsx(`input`, {
        "aria-label": `تصفّح صفحات المصحف`,
        type: `range`,
        min: `1`,
        max: book.pages.length,
        dir: `rtl`,
        value: o,
        "aria-valuetext": chapters[s - 1].name + ` ` + arabicNumber(o),
        onChange: (e) => a(Number(e.target.value)),
        onPointerUp: c,
        onPointerCancel: () => a(null),
        onKeyUp: c,
        onBlur: () => a(null),
      }),
    ],
  });
}
export { SurahInfo, SurahList, PageSeek };

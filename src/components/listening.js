import {
  React,
  IconBookOpen,
  IconCheck,
  IconGauge,
  IconMinus,
  IconPlay,
  IconPlus,
  IconRepeat2,
  IconTimer,
  jsxRuntime,
} from "../vendor/icons.js";
import { arabicNumber } from "../utils/format.js";
import { Modal } from "./shared.js";
function VerseStepper({
  q: chapters,
  label: label,
  value: value,
  onChange: onChange,
}) {
  let i = chapters[value.s - 1].verses.length;
  function a(e) {
    onChange({
      ...value,
      a: e,
    });
  }
  return jsxRuntime.jsxs(`fieldset`, {
    children: [
      jsxRuntime.jsx(`legend`, {
        children: label,
      }),
      jsxRuntime.jsx(`select`, {
        "aria-label": label + ` سورة`,
        value: value.s,
        onChange: (e) =>
          onChange({
            s: +e.target.value,
            a: 1,
          }),
        children: chapters.map((e, t) =>
          jsxRuntime.jsxs(
            `option`,
            {
              value: t + 1,
              children: [arabicNumber(t + 1), ` · `, e.name],
            },
            t,
          ),
        ),
      }),
      jsxRuntime.jsxs(`div`, {
        className: `verseStepper`,
        children: [
          jsxRuntime.jsx(`button`, {
            "aria-label": label + ` الآية السابقة`,
            disabled: value.a <= 1,
            onClick: () => a(value.a - 1),
            children: jsxRuntime.jsx(IconMinus, {}),
          }),
          jsxRuntime.jsx(`select`, {
            "aria-label": label + ` آية`,
            value: value.a,
            onChange: (e) => a(+e.target.value),
            children: chapters[value.s - 1].verses.map((e, t) =>
              jsxRuntime.jsx(
                `option`,
                {
                  value: t + 1,
                  children: arabicNumber(t + 1),
                },
                t,
              ),
            ),
          }),
          jsxRuntime.jsx(`button`, {
            "aria-label": label + ` الآية التالية`,
            disabled: value.a >= i,
            onClick: () => a(value.a + 1),
            children: jsxRuntime.jsx(IconPlus, {}),
          }),
        ],
      }),
    ],
  });
}
function ListeningOptions({
  label: label,
  icon: icon,
  items: items,
  value: value,
  change: change,
  kind: kind,
  format = (e) => e + `×`,
  note: note,
}) {
  return jsxRuntime.jsxs(`section`, {
    className: `listenBlock ` + kind,
    children: [
      jsxRuntime.jsxs(`h3`, {
        children: [jsxRuntime.jsx(icon, {}), ` `, label],
      }),
      note &&
        jsxRuntime.jsx(`small`, {
          children: note,
        }),
      jsxRuntime.jsx(`div`, {
        className: `listenChips`,
        role: `group`,
        "aria-label": label,
        children: items.map((e) =>
          jsxRuntime.jsxs(
            `button`,
            {
              "data-value": e,
              onClick: () => change(e),
              "aria-pressed": value === e,
              children: [
                value === e &&
                  jsxRuntime.jsx(IconCheck, {
                    size: 14,
                  }),
                jsxRuntime.jsx(`bdi`, {
                  dir: kind === `delayChoice` ? `rtl` : `ltr`,
                  children: format(e),
                }),
              ],
            },
            e,
          ),
        ),
      }),
    ],
  });
}
var _m = [`بدون`, `نصف مدتها`, `قدر مدتها`, `مرة ونصف`, `ضعف مدتها`];
function ListeningSettings({
  speed: speed,
  setSpeed: setSpeed,
  gap: gap,
  setGap: setGap,
}) {
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      jsxRuntime.jsx(ListeningOptions, {
        label: `سرعة التلاوة`,
        icon: IconGauge,
        kind: `rateChoice`,
        value: speed,
        change: setSpeed,
        items: [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2],
      }),
      jsxRuntime.jsx(ListeningOptions, {
        label: `مهلة بعد كل آية`,
        icon: IconTimer,
        kind: `delayChoice`,
        value: gap,
        change: setGap,
        note: `وقت لترديد الآية بعد القارئ حسب سرعة الاستماع.`,
        items: [0, 0.5, 1, 1.5, 2],
        format: (e) => _m[e * 2],
      }),
    ],
  });
}
function Passage({
  q: chapters,
  book: book,
  index: index,
  to: to,
  clip: clip,
  start: start,
  clear: clear,
  close: close,
  speed: speed,
  setSpeed: setSpeed,
  gap: gap,
  setGap: setGap,
  repeat: repeat,
  setRepeat: setRepeat,
}) {
  let [m, h] = React.useState(book.verses[clip?.begin ?? index]),
    [g, _] = React.useState(book.verses[clip?.end ?? to]),
    [v, y] = React.useState(clip?.times ?? 1),
    b = book.numbers.get(m.s + `:` + m.a),
    x = book.numbers.get(g.s + `:` + g.a),
    S = x >= b;
  return jsxRuntime.jsxs(Modal, {
    title: `إعدادات الاستماع`,
    cls: `passage listeningPanel`,
    close: close,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `listenBody`,
        children: [
          jsxRuntime.jsx(ListeningSettings, {
            speed: speed,
            setSpeed: setSpeed,
            gap: gap,
            setGap: setGap,
          }),
          jsxRuntime.jsx(ListeningOptions, {
            label: `تكرار كل آية`,
            icon: IconRepeat2,
            kind: `verseChoice`,
            value: repeat,
            change: setRepeat,
            items: [1, 2, 3, 5, 7, 10, 20],
          }),
          jsxRuntime.jsxs(`section`, {
            className: `listenBlock`,
            children: [
              jsxRuntime.jsxs(`h3`, {
                children: [jsxRuntime.jsx(IconBookOpen, {}), ` مقطع للحفظ`],
              }),
              jsxRuntime.jsxs(`div`, {
                className: `passageEnds`,
                children: [
                  jsxRuntime.jsx(VerseStepper, {
                    q: chapters,
                    label: `من`,
                    value: m,
                    onChange: h,
                  }),
                  jsxRuntime.jsx(VerseStepper, {
                    q: chapters,
                    label: `إلى`,
                    value: g,
                    onChange: _,
                  }),
                ],
              }),
              jsxRuntime.jsxs(`div`, {
                className: `quickEnds`,
                children: [
                  jsxRuntime.jsx(`button`, {
                    onClick: () => _(m),
                    children: `هذه الآية`,
                  }),
                  jsxRuntime.jsx(`button`, {
                    onClick: () => {
                      (h({
                        s: m.s,
                        a: 1,
                      }),
                        _({
                          s: m.s,
                          a: chapters[m.s - 1].verses.length,
                        }));
                    },
                    children: `السورة كاملة`,
                  }),
                  jsxRuntime.jsx(`button`, {
                    onClick: () => {
                      (h(book.verses[index]), _(book.verses[to]));
                    },
                    children: `لنهاية الصفحة`,
                  }),
                ],
              }),
              !S &&
                jsxRuntime.jsx(`small`, {
                  role: `alert`,
                  children: `اختر نهاية تلي البداية أو تساويها.`,
                }),
            ],
          }),
          jsxRuntime.jsx(ListeningOptions, {
            label: `تكرار المقطع كاملًا`,
            icon: IconRepeat2,
            kind: `cycleChoice`,
            value: v,
            change: y,
            items: [1, 2, 3, 4, 5, 7, 10, 20, 0],
            format: (e) => (e ? e + `×` : `∞ مستمر`),
          }),
          clip &&
            jsxRuntime.jsx(`button`, {
              className: `link`,
              onClick: clear,
              children: `إلغاء تحديد المقطع`,
            }),
        ],
      }),
      jsxRuntime.jsxs(`div`, {
        className: `listenApply`,
        children: [
          jsxRuntime.jsxs(`button`, {
            className: `primary`,
            disabled: !S,
            onClick: () =>
              start({
                begin: b,
                end: x,
                times: v,
                cycle: 1,
              }),
            children: [
              jsxRuntime.jsx(IconPlay, {
                size: 17,
                fill: `currentColor`,
              }),
              ` تشغيل المقطع`,
            ],
          }),
          jsxRuntime.jsx(`button`, {
            className: `outline`,
            onClick: close,
            children: `تم`,
          }),
        ],
      }),
    ],
  });
}
export { Passage, ListeningSettings };

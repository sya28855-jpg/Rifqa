import {
  React,
  IconArrowLeft,
  IconBookBookmark,
  IconBookOpen,
  IconEye,
  IconPlus,
  IconRotateCcw,
  jsxRuntime,
} from "../vendor/icons.js";
import { arabicNumber, dateKey, verseCount } from "../utils/format.js";
import { Modal } from "../components/shared.js";
var pp = [`متفلّت`, `متوسط`, `متقن`, `غير مقيّم`],
  mp = (e, t) => e.levels?.[t] ?? 3;
function Rating({ p: progress, id: id, update: update }) {
  return jsxRuntime.jsxs(`div`, {
    className: `grade row`,
    children: [
      jsxRuntime.jsx(`small`, {
        children: `مستوى حفظي`,
      }),
      pp.slice(0, 3).map((r, i) =>
        jsxRuntime.jsx(
          `button`,
          {
            className: `level l` + i,
            "aria-pressed": mp(progress, id) === i,
            onClick: () =>
              update({
                levels: {
                  ...progress.levels,
                  [id]: i,
                },
              }),
            children: r,
          },
          i,
        ),
      ),
    ],
  });
}
function ReviewForm({ q: chapters, p: progress, save: save, close: close }) {
  let [i, a] = React.useState(progress.s),
    [o, s] = React.useState(progress.a),
    [c, l] = React.useState(
      Math.min(
        progress.a + progress.goal - 1,
        chapters[progress.s - 1].verses.length,
      ),
    ),
    [u, d] = React.useState(1),
    f = chapters[i - 1].verses.map((e, t) =>
      jsxRuntime.jsx(
        `option`,
        {
          value: t + 1,
          children: arabicNumber(t + 1),
        },
        t,
      ),
    );
  return jsxRuntime.jsx(Modal, {
    title: `تسجيل محفوظ وتقييمه`,
    close: close,
    children: jsxRuntime.jsxs(`form`, {
      className: `stack`,
      onSubmit: function (e) {
        e.preventDefault();
        let r = {
            ...progress.marks,
          },
          a = {
            ...progress.levels,
          };
        for (let e = o; e <= c; e++) {
          let t = i + `:` + e;
          ((r[t] ??= dateKey()), (a[t] = u));
        }
        save({
          marks: r,
          levels: a,
        });
      },
      children: [
        jsxRuntime.jsxs(`label`, {
          children: [
            `السورة`,
            jsxRuntime.jsx(`select`, {
              value: i,
              onChange: (t) => {
                (a(+t.target.value),
                  s(1),
                  l(chapters[t.target.value - 1].verses.length));
              },
              children: chapters.map((e) =>
                jsxRuntime.jsx(
                  `option`,
                  {
                    value: e.id,
                    children: e.name,
                  },
                  e.id,
                ),
              ),
            }),
          ],
        }),
        jsxRuntime.jsxs(`div`, {
          className: `row`,
          children: [
            jsxRuntime.jsxs(`label`, {
              children: [
                `من الآية`,
                jsxRuntime.jsx(`select`, {
                  value: o,
                  onChange: (e) => {
                    (s(+e.target.value), l(Math.max(c, +e.target.value)));
                  },
                  children: f,
                }),
              ],
            }),
            jsxRuntime.jsxs(`label`, {
              children: [
                `إلى الآية`,
                jsxRuntime.jsx(`select`, {
                  value: c,
                  onChange: (e) => l(+e.target.value),
                  children: f.slice(o - 1),
                }),
              ],
            }),
          ],
        }),
        jsxRuntime.jsxs(`label`, {
          children: [
            `مستوى الحفظ`,
            jsxRuntime.jsx(`select`, {
              value: u,
              onChange: (e) => d(+e.target.value),
              children: pp.slice(0, 3).map((e, t) =>
                jsxRuntime.jsx(
                  `option`,
                  {
                    value: t,
                    children: e,
                  },
                  t,
                ),
              ),
            }),
          ],
        }),
        jsxRuntime.jsx(`small`, {
          children: `سيُضاف المقطع إلى المحفوظ ويُحدَّث مستوى الآيات المسجّلة سابقًا مع الاحتفاظ بتاريخ حفظها.`,
        }),
        jsxRuntime.jsxs(`button`, {
          className: `primary`,
          children: [`تسجيل `, verseCount(c - o + 1)],
        }),
      ],
    }),
  });
}
function ReviewRound({
  ids: ids,
  close: close,
  q: chapters,
  p: progress,
  update: update,
}) {
  let [a, o] = React.useState(0),
    [s, c] = React.useState(!1),
    l = ids[a],
    [u, d] = l ? l.split(`:`).map(Number) : [];
  return jsxRuntime.jsx(Modal, {
    title: `مراجعة المحفوظ`,
    close: close,
    children: jsxRuntime.jsx(`div`, {
      className: `stack reviewRound`,
      children: l
        ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [
              jsxRuntime.jsxs(`small`, {
                children: [
                  `الآية `,
                  arabicNumber(a + 1),
                  ` من `,
                  arabicNumber(ids.length),
                ],
              }),
              jsxRuntime.jsxs(`h2`, {
                children: [
                  `سورة `,
                  chapters[u - 1].name,
                  ` · الآية `,
                  arabicNumber(d),
                ],
              }),
              s
                ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
                    children: [
                      jsxRuntime.jsx(`p`, {
                        className: `recallText`,
                        children: chapters[u - 1].verses[d - 1][0],
                      }),
                      jsxRuntime.jsx(`b`, {
                        children: `كيف كان تسميعك؟`,
                      }),
                      jsxRuntime.jsx(`div`, {
                        className: `grade row`,
                        children: pp.slice(0, 3).map((e, t) =>
                          jsxRuntime.jsx(
                            `button`,
                            {
                              className: `level l` + t,
                              onClick: () =>
                                (function (e) {
                                  (update({
                                    levels: {
                                      ...progress.levels,
                                      [l]: e,
                                    },
                                  }),
                                    o(a + 1),
                                    c(!1));
                                })(t),
                              children: e,
                            },
                            t,
                          ),
                        ),
                      }),
                    ],
                  })
                : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                    children: [
                      jsxRuntime.jsx(`p`, {
                        children: `سمّع الآية من ذاكرتك ثم اكشفها للتأكد.`,
                      }),
                      jsxRuntime.jsxs(`button`, {
                        className: `primary`,
                        onClick: () => c(!0),
                        children: [jsxRuntime.jsx(IconEye, {}), `كشف الآية`],
                      }),
                    ],
                  }),
              jsxRuntime.jsxs(`button`, {
                className: `link`,
                onClick: () => {
                  (o(a + 1), c(!1));
                },
                children: [
                  `تخطّي الآية`,
                  jsxRuntime.jsx(IconArrowLeft, {
                    size: 16,
                  }),
                ],
              }),
            ],
          })
        : jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [`أتممت مراجعة `, verseCount(ids.length)],
              }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                onClick: close,
                children: `تم`,
              }),
            ],
          }),
    }),
  });
}
function Review({ p: progress, q: chapters, update: update, read: read }) {
  let [i, a] = React.useState(-1),
    [o, s] = React.useState(!1),
    [c, l] = React.useState(null),
    [u, d] = React.useState(12),
    f = Object.keys(progress.marks).sort(
      (t, n) =>
        mp(progress, t) - mp(progress, n) ||
        t.localeCompare(n, `en`, {
          numeric: !0,
        }),
    ),
    p = f.filter((t) => i === -1 || mp(progress, t) === i);
  return jsxRuntime.jsxs(`section`, {
    className: `card mastery`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row between`,
        children: [
          jsxRuntime.jsxs(`h2`, {
            children: [jsxRuntime.jsx(IconBookBookmark, {}), `مستويات الحفظ`],
          }),
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: () => s(!0),
            children: [
              jsxRuntime.jsx(IconPlus, {
                size: 17,
              }),
              `تسجيل محفوظ`,
            ],
          }),
        ],
      }),
      jsxRuntime.jsx(`div`, {
        className: `levelTabs`,
        children: pp.slice(0, 3).map((t, n) =>
          jsxRuntime.jsxs(
            `button`,
            {
              className: `level l` + n,
              "aria-pressed": i === n,
              onClick: () => {
                (a(i === n ? -1 : n), d(12));
              },
              children: [
                jsxRuntime.jsx(`b`, {
                  children: arabicNumber(
                    f.filter((t) => mp(progress, t) === n).length,
                  ),
                }),
                `حفظ `,
                t,
              ],
            },
            t,
          ),
        ),
      }),
      jsxRuntime.jsxs(`div`, {
        className: `row between gradeFilters`,
        children: [
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: () => a(-1),
            "aria-pressed": i === -1,
            children: [`الكل (`, arabicNumber(f.length), `)`],
          }),
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            "aria-pressed": i === 3,
            onClick: () => a(3),
            children: [
              `غير مقيّم (`,
              arabicNumber(f.filter((t) => mp(progress, t) === 3).length),
              `)`,
            ],
          }),
        ],
      }),
      p.length
        ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [
              jsxRuntime.jsxs(`button`, {
                className: `primary reviewStart`,
                onClick: () => l(p),
                children: [
                  jsxRuntime.jsx(IconRotateCcw, {
                    size: 18,
                  }),
                  `مراجعة `,
                  i === -1 ? `المحفوظ` : pp[i],
                  ` · `,
                  verseCount(p.length),
                ],
              }),
              p.slice(0, u).map((i) => {
                let [a, o] = i.split(`:`).map(Number);
                return jsxRuntime.jsxs(
                  `div`,
                  {
                    className: `row between gradedVerse`,
                    children: [
                      jsxRuntime.jsxs(`button`, {
                        className: `link`,
                        onClick: () => read(a, o),
                        children: [
                          jsxRuntime.jsx(IconBookOpen, {
                            size: 16,
                          }),
                          chapters[a - 1].name,
                          ` · `,
                          arabicNumber(o),
                        ],
                      }),
                      jsxRuntime.jsx(Rating, {
                        p: progress,
                        id: i,
                        update: update,
                      }),
                    ],
                  },
                  i,
                );
              }),
              u < p.length &&
                jsxRuntime.jsx(`button`, {
                  className: `link`,
                  onClick: () => d(u + 24),
                  children: `عرض المزيد`,
                }),
            ],
          })
        : jsxRuntime.jsx(`p`, {
            children: f.length
              ? `لا توجد آيات بهذا المستوى حاليًا.`
              : `سجّل ما تحفظه أو اضغط على «حفظت الآية» في وِردك اليومي لتبدأ المراجعة.`,
          }),
      o &&
        jsxRuntime.jsx(ReviewForm, {
          p: progress,
          q: chapters,
          close: () => s(!1),
          save: (e) => {
            (update(e), a(-1), s(!1));
          },
        }),
      c &&
        jsxRuntime.jsx(ReviewRound, {
          p: progress,
          q: chapters,
          update: update,
          ids: c,
          close: () => l(null),
        }),
    ],
  });
}
export { Rating, Review };

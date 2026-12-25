import {
  React,
  IconArrowLeft,
  IconBookBookmark,
  IconBookOpen,
  IconCalendarDays,
  IconChartNoAxesColumn,
  IconFlame,
  IconPencil,
  IconShare2,
  IconTarget,
  jsxRuntime,
} from "../vendor/icons.js";
import {
  arabicNumber,
  dateKey,
  hijriDate,
  verseCount,
  markedToday,
} from "../utils/format.js";
import { streakDays, Modal } from "../components/shared.js";
import { Review } from "./review.js";
function Clock() {
  let [e, t] = React.useState(new Date());
  return (
    React.useEffect(() => {
      let e = setInterval(() => t(new Date()), 1e4);
      return () => clearInterval(e);
    }, []),
    jsxRuntime.jsx(`time`, {
      dir: `ltr`,
      children: e.toLocaleTimeString(`ar`, {
        hour: `numeric`,
        minute: `2-digit`,
      }),
    })
  );
}
function Hero({ name: name, begin: begin, q: chapters, p: progress }) {
  return jsxRuntime.jsx(`div`, {
    className: `hero`,
    children: jsxRuntime.jsxs(`div`, {
      className: `heroText`,
      children: [
        jsxRuntime.jsxs(`div`, {
          className: `row date`,
          children: [jsxRuntime.jsx(IconCalendarDays, {}), hijriDate()],
        }),
        jsxRuntime.jsxs(`h1`, {
          children: [`السلام عليكم، `, name?.split(` `)[0] || `يا رفيق`],
        }),
        jsxRuntime.jsxs(`div`, {
          className: `quote`,
          children: [
            jsxRuntime.jsxs(`span`, {
              children: [`﴿ `, chapters[53].verses[16][0], ` ﴾`],
            }),
            ` `,
            jsxRuntime.jsx(`small`, {
              children: `[القمر: ١٧]`,
            }),
          ],
        }),
        jsxRuntime.jsxs(`button`, {
          className: `primary`,
          onClick: begin,
          children: [
            jsxRuntime.jsx(IconBookOpen, {}),
            progress.current || Object.keys(progress.marks).length
              ? `متابعة الحفظ`
              : `ابدأ الحفظ`,
            jsxRuntime.jsx(IconArrowLeft, {}),
          ],
        }),
      ],
    }),
  });
}
function Goal({ p: progress, configure: configure }) {
  let n = markedToday(progress),
    r = Math.min(100, Math.floor((n * 100) / progress.goal)),
    i = streakDays(progress);
  return jsxRuntime.jsxs(`section`, {
    className: `card progress`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row between`,
        children: [
          jsxRuntime.jsxs(`h2`, {
            children: [
              jsxRuntime.jsx(IconChartNoAxesColumn, {}),
              `تقدّمي اليوم`,
            ],
          }),
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: configure,
            children: [
              jsxRuntime.jsx(IconPencil, {
                size: 15,
              }),
              `تعديل الهدف`,
            ],
          }),
        ],
      }),
      jsxRuntime.jsxs(`div`, {
        className: `goalRow row`,
        children: [
          jsxRuntime.jsxs(`div`, {
            className: `ring`,
            children: [
              jsxRuntime.jsxs(`svg`, {
                viewBox: `0 0 120 120`,
                children: [
                  jsxRuntime.jsx(`circle`, {
                    cx: `60`,
                    cy: `60`,
                    r: `53`,
                  }),
                  jsxRuntime.jsx(`circle`, {
                    cx: `60`,
                    cy: `60`,
                    r: `53`,
                    pathLength: `100`,
                    strokeDasharray: r + ` 100`,
                  }),
                ],
              }),
              jsxRuntime.jsxs(`b`, {
                children: [arabicNumber(r), `٪`],
              }),
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            className: `goalText`,
            children: [
              jsxRuntime.jsx(`span`, {
                children: `الهدف اليومي`,
              }),
              jsxRuntime.jsxs(`strong`, {
                children: [
                  arabicNumber(n),
                  ` `,
                  jsxRuntime.jsx(`small`, {
                    children: `من`,
                  }),
                  ` `,
                  verseCount(progress.goal),
                ],
              }),
              jsxRuntime.jsx(`small`, {
                children:
                  r === 100
                    ? `أحسنت، أتممت هدف اليوم!`
                    : n
                      ? `بارك الله فيك، واصل التقدّم`
                      : `كل رحلة تبدأ بآية`,
              }),
            ],
          }),
        ],
      }),
      jsxRuntime.jsxs(`div`, {
        className: `stats row`,
        children: [
          jsxRuntime.jsxs(`div`, {
            children: [
              jsxRuntime.jsx(`span`, {
                className: `statIcon orange`,
                children: jsxRuntime.jsx(IconFlame, {}),
              }),
              jsxRuntime.jsxs(`div`, {
                children: [
                  jsxRuntime.jsxs(`b`, {
                    children: [
                      arabicNumber(i),
                      ` `,
                      i >= 3 && i <= 10 ? `أيام` : `يوم`,
                    ],
                  }),
                  jsxRuntime.jsx(`small`, {
                    children: `سلسلة الحفظ`,
                  }),
                ],
              }),
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            children: [
              jsxRuntime.jsx(`span`, {
                className: `statIcon`,
                children: jsxRuntime.jsx(IconBookBookmark, {}),
              }),
              jsxRuntime.jsxs(`div`, {
                children: [
                  jsxRuntime.jsx(`b`, {
                    children: verseCount(Object.keys(progress.marks).length),
                  }),
                  jsxRuntime.jsx(`small`, {
                    children: `إجمالي الحفظ`,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function PlanEditor({
  p: progress,
  q: chapters,
  close: close,
  apply: apply,
  start: start,
}) {
  let [a, o] = React.useState(start?.s || progress.s),
    [s, c] = React.useState(start?.a || progress.a),
    [l, u] = React.useState(progress.goal);
  return jsxRuntime.jsx(Modal, {
    title: start ? `الانتقال إلى آية` : `تعديل خطة الحفظ`,
    close: close,
    children: jsxRuntime.jsxs(`form`, {
      className: `stack`,
      onSubmit: (e) => {
        (e.preventDefault(),
          apply({
            s: a,
            a: s,
            goal: Number(l),
            current: null,
          }));
      },
      children: [
        jsxRuntime.jsxs(`label`, {
          children: [
            `السورة`,
            jsxRuntime.jsx(`select`, {
              value: a,
              onChange: (e) => {
                (o(+e.target.value), c(1));
              },
              children: chapters.map((e) =>
                jsxRuntime.jsxs(
                  `option`,
                  {
                    value: e.id,
                    children: [arabicNumber(e.id), `. `, e.name],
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
                `البدء من الآية`,
                jsxRuntime.jsx(`select`, {
                  value: s,
                  onChange: (e) => c(+e.target.value),
                  children: chapters[a - 1].verses.map((e, t) =>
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
              ],
            }),
            !start &&
              jsxRuntime.jsxs(`label`, {
                children: [
                  `هدفك اليومي بالآيات`,
                  jsxRuntime.jsx(`input`, {
                    type: `number`,
                    min: `1`,
                    max: `50`,
                    required: !0,
                    value: l,
                    onChange: (e) => u(e.target.value),
                  }),
                ],
              }),
          ],
        }),
        !start &&
          jsxRuntime.jsx(`small`, {
            children: `يبقى ما أتممت حفظه مسجّلًا عند تغيير خطتك.`,
          }),
        jsxRuntime.jsx(`button`, {
          className: `primary`,
          children: start ? `انتقال` : `حفظ الخطة`,
        }),
      ],
    }),
  });
}
function Plan({
  p: progress,
  q: chapters,
  configure: configure,
  begin: begin,
  read: read,
  share: share,
  update: update,
}) {
  let s = Object.keys(progress.marks).length;
  return jsxRuntime.jsxs(`div`, {
    className: `columns plan`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `stack`,
        children: [
          jsxRuntime.jsxs(`section`, {
            className: `card`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [jsxRuntime.jsx(IconTarget, {}), `خطة الحفظ`],
              }),
              jsxRuntime.jsxs(`div`, {
                className: `stack`,
                children: [
                  jsxRuntime.jsxs(`div`, {
                    className: `row between`,
                    children: [
                      jsxRuntime.jsxs(`b`, {
                        children: [`سورة `, chapters[progress.s - 1].name],
                      }),
                      jsxRuntime.jsxs(`button`, {
                        className: `link`,
                        onClick: configure,
                        children: [
                          jsxRuntime.jsx(IconPencil, {
                            size: 16,
                          }),
                          ` تعديل الخطة`,
                        ],
                      }),
                    ],
                  }),
                  jsxRuntime.jsxs(`span`, {
                    children: [
                      `من الآية `,
                      arabicNumber(progress.a),
                      ` إلى الآية `,
                      arabicNumber(
                        Math.min(
                          chapters[progress.s - 1].verses.length,
                          progress.a + progress.goal - 1,
                        ),
                      ),
                    ],
                  }),
                  jsxRuntime.jsxs(`button`, {
                    className: `primary`,
                    onClick: begin,
                    children: [
                      `فتح جلسة الحفظ `,
                      jsxRuntime.jsx(IconArrowLeft, {}),
                    ],
                  }),
                ],
              }),
            ],
          }),
          jsxRuntime.jsx(Review, {
            p: progress,
            q: chapters,
            read: read,
            update: update,
          }),
          jsxRuntime.jsxs(`section`, {
            className: `card`,
            children: [
              jsxRuntime.jsxs(`div`, {
                className: `row between`,
                children: [
                  jsxRuntime.jsxs(`h2`, {
                    children: [
                      jsxRuntime.jsx(IconBookBookmark, {}),
                      `إجمالي المحفوظ`,
                    ],
                  }),
                  s > 0 &&
                    jsxRuntime.jsxs(`button`, {
                      className: `link`,
                      onClick: share,
                      children: [jsxRuntime.jsx(IconShare2, {}), `مشاركة`],
                    }),
                ],
              }),
              jsxRuntime.jsxs(`p`, {
                children: [`حفظت `, arabicNumber(s), ` من ٦٢٣٦ آية`],
              }),
              jsxRuntime.jsx(`progress`, {
                value: s,
                max: `6236`,
              }),
            ],
          }),
        ],
      }),
      jsxRuntime.jsxs(`aside`, {
        className: `stack`,
        children: [
          jsxRuntime.jsx(Goal, {
            p: progress,
            configure: configure,
          }),
          jsxRuntime.jsxs(`section`, {
            className: `card`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [
                  jsxRuntime.jsx(IconCalendarDays, {}),
                  `آخر سبعة أيام`,
                ],
              }),
              Array.from(
                {
                  length: 7,
                },
                (t, n) =>
                  jsxRuntime.jsxs(
                    `div`,
                    {
                      className: `row between day`,
                      children: [
                        jsxRuntime.jsx(`span`, {
                          children: n
                            ? new Date(
                                Date.now() - n * 864e5,
                              ).toLocaleDateString(`ar-EG`, {
                                weekday: `long`,
                                day: `numeric`,
                                month: `long`,
                              })
                            : `اليوم`,
                        }),
                        jsxRuntime.jsx(`b`, {
                          children: verseCount(
                            Object.values(progress.marks).filter(
                              (e) => e === dateKey(-n),
                            ).length,
                          ),
                        }),
                      ],
                    },
                    n,
                  ),
              ),
            ],
          }),
        ],
      }),
    ],
  });
}
export { Clock, Hero, Goal, PlanEditor, Plan };

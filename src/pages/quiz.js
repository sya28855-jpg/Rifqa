import { request } from "../services/account.js";
import {
  React,
  IconArrowLeft,
  IconArrowRight,
  IconBookBookmark,
  IconBookOpen,
  IconCheck,
  IconChevronLeft,
  IconClock3,
  IconHandshake,
  IconListOrdered,
  IconLock,
  IconMedal,
  IconRotateCcw,
  IconSend,
  IconSparkles,
  IconStepBack,
  IconStepForward,
  IconTextCursorInput,
  IconTrophy,
  IconUndo2,
  IconUsers,
  IconX,
  jsxRuntime,
} from "../vendor/icons.js";
import { normalizeArabic, arabicNumber } from "../utils/format.js";
import { errorMessage, Modal, Avatar } from "../components/shared.js";
var nf = {
    short: `قصار السور`,
    amma: `جزء عمّ`,
    baqara: `سورة البقرة`,
    all: `القرآن كاملًا`,
  },
  rf = {
    next: `الآية التالية`,
    before: `الآية السابقة`,
    finish: `أكمل الآية`,
    order: `رتّب الآيات`,
    names: `تعرّف على السورة`,
  };
function af(e, t) {
  return e === `names` ? `names` : e === `next` ? t : e + `:` + t;
}
function of(e) {
  if (e === `names`)
    return {
      mode: `names`,
      scope: `all`,
    };
  let [t, n] = e.includes(`:`) ? e.split(`:`) : [`next`, e];
  return {
    mode: t,
    scope: n,
  };
}
function sf(e) {
  let { mode: t, scope: n } = of(e);
  return rf[t] + (t === `names` ? `` : ` · ` + nf[n]);
}
function cf(e, t) {
  return t.a + (e === `before` ? -1 : +(e === `next`));
}
function lf(e, t, n) {
  return e === `order`
    ? Array.isArray(n) && n.length === 3 && n.every((e, n) => e === t.a + n)
    : n === (e === `names` ? t.s : cf(e, t));
}
function uf(e) {
  let t = e.trimEnd().lastIndexOf(` `);
  return t < 0 ? [``, e.trim()] : [e.slice(0, t), e.slice(t + 1).trim()];
}
function df(e) {
  let t = {
    names: [],
  };
  for (let e in nf) for (let n in rf) t[af(n, e)] = [];
  function n(e) {
    let t = new Set(),
      n = new Set();
    for (let r of e) (t.has(r) && n.add(r), t.add(r));
    return (e) => !n.has(e);
  }
  let r = new Map();
  for (let { id: t, verses: n } of e)
    for (let [e] of n) {
      let n = normalizeArabic(e);
      r.has(n) ? r.get(n) !== t && r.set(n, 0) : r.set(n, t);
    }
  for (let { id: i, verses: a } of e) {
    let e = a.map(([e]) => normalizeArabic(e)),
      o = a.map(([e]) => uf(e).map(normalizeArabic)),
      s = o.map((e) => e[1]),
      c = n(e),
      l = n(o.map((e) => e[0])),
      u = [`all`];
    (i >= 93 && u.push(`short`),
      i >= 78 && u.push(`amma`),
      i === 2 && u.push(`baqara`));
    for (let n = 0; n < e.length; n++) {
      let a = {
        s: i,
        a: n + 1,
      };
      r.get(e[n]) === i && t.names.push(a);
      for (let r of u) {
        c(e[n]) &&
          (n + 1 < e.length &&
            t[r].push({
              ...a,
              words: e,
            }),
          n > 0 &&
            t[`before:` + r].push({
              ...a,
              words: e,
            }));
        let [i, u] = o[n];
        (i.includes(` `) &&
          u &&
          l(i) &&
          t[`finish:` + r].push({
            ...a,
            words: s,
          }),
          n + 2 < e.length &&
            e.slice(n, n + 3).every(c) &&
            t[`order:` + r].push(a));
      }
    }
  }
  let i = new Map();
  return {
    quiz: function (n, r, a = !0) {
      if (a && i.get(n)?.key === r) return i.get(n).questions;
      let o = 1;
      for (let e of r + n) o = (Math.imul(o, 31) + e.charCodeAt(0)) >>> 0;
      function s(e) {
        return (
          (o = (Math.imul(1664525, o) + 0x3c6ef35f) >>> 0),
          Math.floor((e * o) / 4294967296)
        );
      }
      let { mode: c } = of(n),
        l = t[n].slice(),
        u = [];
      for (; u.length < 5 && l.length;) {
        let t = l.splice(s(l.length), 1)[0],
          { s: n, a: r, words: i } = t;
        if (c === `names`) {
          if (u.some((e) => e.s === n)) continue;
          let t = e.map((e) => e.id).filter((e) => e !== n),
            i = [t.splice(s(t.length), 1)[0], t[s(t.length)]];
          (i.splice(s(3), 0, n),
            u.push({
              s: n,
              a: r,
              options: i,
            }));
        } else if (c === `order`) {
          if (u.some((e) => e.s === n && Math.abs(e.a - r) < 3)) continue;
          u.push({
            s: n,
            a: r,
            options: [
              [0, 2, 1],
              [1, 0, 2],
              [1, 2, 0],
              [2, 0, 1],
              [2, 1, 0],
            ][s(5)].map((e) => r + e),
          });
        } else {
          let e = cf(c, t),
            a = [e],
            o = i
              .map((e, t) => t + 1)
              .filter((t) => t !== r && t !== e && i[t - 1]);
          for (; a.length < 3 && o.length;) {
            let e = o.splice(s(o.length), 1)[0];
            a.some((t) => i[t - 1] === i[e - 1]) || a.push(e);
          }
          if (a.length < 3) continue;
          let l = s(3);
          (([a[0], a[l]] = [a[l], a[0]]),
            u.push({
              s: n,
              a: r,
              options: a,
            }));
        }
      }
      if (u.length !== 5) throw Error(`تعذّر تجهيز الأسئلة`);
      return (
        a &&
          i.set(n, {
            questions: u,
            key: r,
          }),
        u
      );
    },
    validTopic: function (e) {
      return typeof e == `string` && Object.hasOwn(t, e);
    },
  };
}
var ff = {
    next: IconStepForward,
    before: IconStepBack,
    finish: IconTextCursorInput,
    order: IconListOrdered,
    names: IconBookBookmark,
  },
  pf = {
    next: `ما الآية التي تليها؟`,
    before: `ما الآية التي تسبقها؟`,
    finish: `ما الكلمة الأخيرة في هذه الآية؟`,
    names: `في أيّ سورة وردت هذه الآية؟`,
    order: `اختر الآيات بالترتيب الذي وردت به في السورة.`,
  };
function Quiz({
  group = 0,
  q: chapters,
  user: user,
  read: read,
  auth: auth,
  go: go,
  invite: invite,
}) {
  let [s, c] = React.useState(`next`),
    [l, u] = React.useState(`short`),
    d = af(s, l);
  return jsxRuntime.jsxs(`div`, {
    className: `quizZone`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row between roundHeading`,
        children: [
          jsxRuntime.jsx(`h2`, {
            children: `اختبارات الحفظ اليومية`,
          }),
          s !== `names` &&
            jsxRuntime.jsx(`select`, {
              "aria-label": `نطاق الاختبار`,
              value: l,
              onChange: (e) => u(e.target.value),
              children: Object.entries(nf).map(([e, t]) =>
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
      jsxRuntime.jsxs(`div`, {
        className: `modeChoices`,
        children: [
          Object.entries(rf).map(([e, t]) => {
            let n = ff[e];
            return jsxRuntime.jsxs(
              `button`,
              {
                "aria-pressed": s === e,
                onClick: () => c(e),
                children: [jsxRuntime.jsx(n, {}), t],
              },
              e,
            );
          }),
          jsxRuntime.jsxs(`button`, {
            className: `duelStart`,
            onClick: () => (invite ? invite(d) : go(`community/groups/invite`)),
            children: [jsxRuntime.jsx(IconUsers, {}), `تحدَّ صديقًا`],
          }),
        ],
      }),
      jsxRuntime.jsx(
        Challenge,
        {
          group: group,
          q: chapters,
          user: user,
          read: read,
          auth: auth,
          topic: d,
        },
        d,
      ),
    ],
  });
}
function QuizPrompt({
  q: chapters,
  mode: mode,
  current: current,
  selected: selected,
  answer: answer,
  busy: busy,
}) {
  let [o, s] = React.useState([]),
    { s: c, a: l, options: u } = current,
    d = chapters[c - 1],
    f = (e) => d.verses[e - 1][0],
    p = mode === `order`,
    m = mode === `names`,
    h = mode === `finish`,
    g = f(l),
    _ = p && selected,
    v = _ ? [l, l + 1, l + 2] : u,
    y = m ? c : cf(mode, current);
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `quizPrompt`,
        children: [
          jsxRuntime.jsx(`small`, {
            children:
              m && !selected
                ? `اقرأ الآية`
                : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                    children: [
                      `سورة `,
                      d.name,
                      !p && ` · الآية ` + arabicNumber(l),
                    ],
                  }),
          }),
          p
            ? jsxRuntime.jsx(`b`, {
                children: selected ? `الترتيب الصحيح` : `ثلاث آيات متتالية`,
              })
            : jsxRuntime.jsx(`p`, {
                children: h && !selected ? uf(g)[0] + ` …` : g,
              }),
        ],
      }),
      !_ &&
        jsxRuntime.jsx(`h3`, {
          children: pf[mode],
        }),
      v.map((t, n) => {
        let c = o.indexOf(t),
          l = p
            ? _
              ? selected[n] === t
                ? `hit`
                : `miss`
              : c >= 0
                ? `numbered`
                : ``
            : selected
              ? t === y
                ? `hit`
                : selected === t
                  ? `miss`
                  : ``
              : ``;
        return jsxRuntime.jsxs(
          `button`,
          {
            className: `option ` + l,
            disabled: busy || !!selected,
            "aria-pressed": p && !selected ? c !== -1 : void 0,
            onClick: () => {
              if (!p) return answer(t);
              s(c === -1 ? [...o, t] : o.filter((e) => e !== t));
            },
            children: [
              jsxRuntime.jsx(`span`, {
                children: p
                  ? _
                    ? arabicNumber(n + 1)
                    : c === -1
                      ? `–`
                      : arabicNumber(c + 1)
                  : selected && t === y
                    ? jsxRuntime.jsx(IconCheck, {
                        size: 17,
                      })
                    : t === selected
                      ? jsxRuntime.jsx(IconX, {
                          size: 17,
                        })
                      : `أبج`[n],
              }),
              m ? `سورة ` + chapters[t - 1].name : h ? uf(f(t))[1] : f(t),
            ],
          },
          t,
        );
      }),
      p &&
        !selected &&
        jsxRuntime.jsxs(`div`, {
          className: `row between quizNext`,
          children: [
            jsxRuntime.jsxs(`button`, {
              className: `link`,
              disabled: busy || !o.length,
              onClick: () => s(o.slice(0, -1)),
              children: [
                jsxRuntime.jsx(IconUndo2, {
                  size: 16,
                }),
                `تراجع`,
              ],
            }),
            jsxRuntime.jsx(`button`, {
              className: `primary`,
              disabled: busy || o.length !== 3,
              onClick: () => answer(o),
              children: `تحقّق من الترتيب`,
            }),
          ],
        }),
    ],
  });
}
function QuizCard({
  topic: topic,
  q: chapters,
  read: read,
  questions: questions,
  answers: answers,
  step: step,
  next: next,
  answer: answer,
  busy: busy,
  error: error,
  children: children,
}) {
  let { mode: d } = of(topic),
    f = questions[step],
    p = answers[step],
    m = questions.filter((e, t) => !lf(d, e, answers[t])),
    h = questions.length - m.length;
  return (
    React.useEffect(() => {
      step > 0 &&
        document.querySelector(`.quizCard`)?.scrollIntoView({
          block: `start`,
          behavior: `instant`,
        });
    }, [step]),
    jsxRuntime.jsxs(`section`, {
      className: `card quizCard`,
      children: [
        jsxRuntime.jsxs(`div`, {
          className: `row between`,
          children: [
            jsxRuntime.jsxs(`h2`, {
              children: [
                jsxRuntime.jsx(IconTrophy, {}),
                d === `names` ? `تحدّي اسم السورة` : rf[d],
              ],
            }),
            jsxRuntime.jsx(`b`, {
              className: `scoreTag`,
              children: f
                ? `السؤال ` + arabicNumber(step + 1) + ` من ٥`
                : `النتيجة`,
            }),
          ],
        }),
        jsxRuntime.jsx(`div`, {
          className: `quizSteps`,
          children: questions.map((e, t) =>
            jsxRuntime.jsx(
              `i`,
              {
                className: answers[t]
                  ? lf(d, e, answers[t])
                    ? `hit`
                    : `miss`
                  : step === t
                    ? `now`
                    : ``,
              },
              t,
            ),
          ),
        }),
        f
          ? jsxRuntime.jsxs(
              `div`,
              {
                children: [
                  jsxRuntime.jsx(QuizPrompt, {
                    q: chapters,
                    mode: d,
                    current: f,
                    selected: p,
                    answer: answer,
                    busy: busy,
                  }),
                  p &&
                    jsxRuntime.jsxs(`div`, {
                      className: `row between quizNext`,
                      "aria-live": `polite`,
                      children: [
                        jsxRuntime.jsx(`b`, {
                          children: lf(d, f, p)
                            ? `أحسنت، إجابة صحيحة`
                            : d === `order`
                              ? `راجع الترتيب الصحيح أعلاه`
                              : `تأمّل الإجابة الصحيحة بعلامة ✓`,
                        }),
                        jsxRuntime.jsxs(`button`, {
                          className: `primary`,
                          onClick: () => next(step + 1),
                          children: [
                            step === 4 ? `عرض النتيجة` : `السؤال التالي`,
                            jsxRuntime.jsx(IconArrowLeft, {
                              size: 16,
                            }),
                          ],
                        }),
                      ],
                    }),
                ],
              },
              step,
            )
          : jsxRuntime.jsxs(`div`, {
              className: `results`,
              children: [
                jsxRuntime.jsx(IconMedal, {
                  size: 46,
                }),
                jsxRuntime.jsxs(`strong`, {
                  children: [arabicNumber(h), ` من ٥`],
                }),
                jsxRuntime.jsx(`h3`, {
                  children:
                    h === 5
                      ? `ما شاء الله، أتممت التحدّي بلا أخطاء!`
                      : `بارك الله في سعيك، واصل المراجعة`,
                }),
                m.map((e) =>
                  jsxRuntime.jsxs(
                    `button`,
                    {
                      className: `reviewLink`,
                      onClick: () => read(e.s, cf(d, e)),
                      children: [
                        jsxRuntime.jsx(IconBookOpen, {
                          size: 18,
                        }),
                        `راجع سورة `,
                        chapters[e.s - 1].name,
                        ` · الآية `,
                        arabicNumber(cf(d, e)),
                        jsxRuntime.jsx(IconChevronLeft, {
                          size: 16,
                        }),
                      ],
                    },
                    e.s + `:` + e.a,
                  ),
                ),
                children,
              ],
            }),
        error &&
          jsxRuntime.jsx(`p`, {
            role: `alert`,
            children: error,
          }),
      ],
    })
  );
}
var _f;
function vf(e, t) {
  return (
    (_f ??= df(e)),
    {
      practice: !0,
      questions: _f.quiz(t, String(Math.random()), !1),
    }
  );
}
function Challenge({
  group: group,
  q: chapters,
  user: user,
  read: read,
  auth: auth,
  topic: topic,
}) {
  let [o, s] = React.useState(null),
    [c, l] = React.useState([]),
    [u, d] = React.useState(0),
    [f, p] = React.useState(``),
    [m, h] = React.useState(!1),
    [g, _] = React.useState(null),
    [v, y] = React.useState(0);
  if (
    (React.useEffect(() => {
      if (o?.practice) return;
      let n = !0;
      return (
        p(``),
        request(`challenge`, {
          topic: topic,
          group: group,
        })
          .then((e) => {
            n && (o && o.day !== e.day && (d(0), l([]), _(null)), s(e));
          })
          .catch((e) => {
            n &&
              (!o && (e.status === 400 || !e.status || e.status >= 500)
                ? (s(vf(chapters, topic)),
                  p(`تعذّر جلب تحدّي اليوم. يمكنك متابعة التدريب الفردي.`))
                : p(errorMessage(e)));
          }),
        () => {
          n = !1;
        }
      );
    }, [v, topic, group, user?.id]),
    !o)
  )
    return jsxRuntime.jsx(`div`, {
      className: `card`,
      children: f
        ? jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: () => y(v + 1),
            children: [f, ` · أعد المحاولة`],
          })
        : `جارٍ إعداد التحدّي…`,
    });
  let { questions: b, ranking: x, best: S } = o;
  function C() {
    (d(0), l([]), _(null), s(null), y(v + 1));
  }
  function w() {
    (l([]),
      d(0),
      p(``),
      s(vf(chapters, topic)),
      document.querySelector(`.quizCard`)?.scrollIntoView({
        block: `start`,
        behavior: `instant`,
      }));
  }
  return o.practice
    ? jsxRuntime.jsxs(`div`, {
        className: `quizGrid`,
        children: [
          jsxRuntime.jsx(QuizCard, {
            q: chapters,
            topic: topic,
            read: read,
            questions: b,
            answers: c,
            step: u,
            next: d,
            answer: (e) => l([...c, e]),
            children: jsxRuntime.jsxs(`button`, {
              className: `primary`,
              onClick: w,
              children: [
                jsxRuntime.jsx(IconSparkles, {
                  size: 18,
                }),
                `أسئلة جديدة`,
              ],
            }),
          }),
          jsxRuntime.jsxs(`aside`, {
            className: `card practiceInfo`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [jsxRuntime.jsx(IconBookOpen, {}), `تدريب فردي`],
              }),
              jsxRuntime.jsx(`p`, {
                children:
                  f ||
                  `اختبر نفسك بأسئلة جديدة في كل جولة. تبقى نتيجتك خاصة بك.`,
              }),
              jsxRuntime.jsx(`button`, {
                className: `link`,
                onClick: C,
                children: `العودة لتحدّي اليوم`,
              }),
            ],
          }),
        ],
      })
    : jsxRuntime.jsxs(`div`, {
        className: `quizGrid`,
        children: [
          jsxRuntime.jsxs(QuizCard, {
            q: chapters,
            topic: topic,
            read: read,
            questions: b,
            answers: c,
            step: u,
            next: d,
            busy: m,
            error: f,
            answer: (e) => l([...c, e]),
            children: [
              g === user?.id
                ? jsxRuntime.jsx(`p`, {
                    role: `status`,
                    children: `نُشرت أفضل نتيجة لك اليوم.`,
                  })
                : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                    children: [
                      jsxRuntime.jsxs(`button`, {
                        className: `primary publishScore`,
                        disabled: m,
                        onClick: async function () {
                          if (!user) return auth();
                          (h(!0), p(``));
                          try {
                            (s(
                              await request(`challenge`, {
                                group: group,
                                topic: topic,
                                day: o.day,
                                answers: c,
                              }),
                            ),
                              _(user.id));
                          } catch (e) {
                            p(errorMessage(e));
                          } finally {
                            h(!1);
                          }
                        },
                        children: [
                          group
                            ? jsxRuntime.jsx(IconLock, {
                                size: 18,
                              })
                            : jsxRuntime.jsx(IconTrophy, {
                                size: 18,
                              }),
                          user
                            ? group
                              ? `مشاركة النتيجة مع المجموعة`
                              : `انشر نتيجتي في المجتمع`
                            : `سجّل الدخول للمشاركة`,
                        ],
                      }),
                      jsxRuntime.jsxs(`small`, {
                        children: [
                          `يظهر اسمك وأفضل نتيجة لك اليوم `,
                          group
                            ? `لأعضاء المجموعة فقط`
                            : `في لوحة التحدّي العامة`,
                          ` `,
                          `عند النشر.`,
                        ],
                      }),
                    ],
                  }),
              jsxRuntime.jsxs(`button`, {
                className: `outline`,
                disabled: m,
                onClick: w,
                children: [
                  jsxRuntime.jsx(IconSparkles, {
                    size: 17,
                  }),
                  `تدرّب بأسئلة جديدة`,
                ],
              }),
              jsxRuntime.jsxs(`button`, {
                className: `link`,
                disabled: m,
                onClick: C,
                children: [
                  jsxRuntime.jsx(IconRotateCcw, {
                    size: 16,
                  }),
                  `أعد المحاولة`,
                ],
              }),
            ],
          }),
          jsxRuntime.jsxs(`aside`, {
            className: `card ranking`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [
                  jsxRuntime.jsx(IconMedal, {}),
                  group ? `ترتيب المجموعة` : `متصدّرو اليوم`,
                ],
              }),
              jsxRuntime.jsxs(`small`, {
                children: [sf(topic), ` · أفضل ١٠ نتائج`],
              }),
              S != null &&
                jsxRuntime.jsxs(`b`, {
                  className: `myBest`,
                  children: [`أفضل نتيجة لك `, arabicNumber(S), ` من ٥`],
                }),
              x.map((e, t) =>
                jsxRuntime.jsxs(
                  `div`,
                  {
                    className: `row rankLine`,
                    children: [
                      jsxRuntime.jsx(`span`, {
                        children: arabicNumber(t + 1),
                      }),
                      jsxRuntime.jsx(Avatar, {
                        user: e,
                      }),
                      jsxRuntime.jsx(`b`, {
                        className: `grow`,
                        children: e.name,
                      }),
                      jsxRuntime.jsxs(`b`, {
                        children: [arabicNumber(e.points), ` / ٥`],
                      }),
                    ],
                  },
                  e.id,
                ),
              ),
              !x.length &&
                jsxRuntime.jsxs(`div`, {
                  className: `firstScore`,
                  children: [
                    jsxRuntime.jsx(IconSparkles, {}),
                    jsxRuntime.jsx(`p`, {
                      children: `كن أول من يشارك نتيجته اليوم.`,
                    }),
                  ],
                }),
              jsxRuntime.jsx(`small`, {
                children: `تتجدّد الأسئلة والنتائج يوميًا عند منتصف الليل بالتوقيت العالمي.`,
              }),
            ],
          }),
        ],
      });
}
function Invite({
  initial: initial,
  room: room,
  user: user,
  close: close,
  go: go,
  notify: notify,
}) {
  let o = room.members.filter((e) => e.id !== user.id),
    [s, c] = React.useState(of(initial.topic).mode),
    [l, u] = React.useState(of(initial.topic).scope),
    [d, f] = React.useState(!1),
    [p, m] = React.useState(``);
  return jsxRuntime.jsx(Modal, {
    title: `تحدَّ صديقًا`,
    close: close,
    heading: jsxRuntime.jsxs(jsxRuntime.Fragment, {
      children: [jsxRuntime.jsx(IconHandshake, {}), `تحدَّ صديقًا`],
    }),
    children: o.length
      ? jsxRuntime.jsxs(`form`, {
          className: `stack`,
          onSubmit: async function (e) {
            e.preventDefault();
            let n = Number(new FormData(e.currentTarget).get(`friend`));
            (f(!0), m(``));
            try {
              let e = await request(`duel`, {
                action: `invite`,
                group: room.id,
                friend: n,
                topic: af(s, l),
              });
              (notify(`وصلت دعوة التحدّي إلى إشعارات ` + e.rival.name),
                go(`community/group/` + room.id + `/duel/` + e.id));
            } catch (e) {
              m(errorMessage(e));
            } finally {
              f(!1);
            }
          },
          children: [
            jsxRuntime.jsxs(`label`, {
              children: [
                `اختر رفيقًا من المجموعة`,
                jsxRuntime.jsx(`select`, {
                  name: `friend`,
                  defaultValue: initial.friend || o[0].id,
                  children: o.map((e) =>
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
            jsxRuntime.jsxs(`label`, {
              children: [
                `نوع الاختبار`,
                jsxRuntime.jsx(`select`, {
                  name: `mode`,
                  value: s,
                  onChange: (e) => c(e.target.value),
                  children: Object.entries(rf).map(([e, t]) =>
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
            s !== `names` &&
              jsxRuntime.jsxs(`label`, {
                children: [
                  `نطاق الاختبار`,
                  jsxRuntime.jsx(`select`, {
                    name: `scope`,
                    value: l,
                    onChange: (e) => u(e.target.value),
                    children: Object.entries(nf).map(([e, t]) =>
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
            jsxRuntime.jsx(`p`, {
              children: `أمامكما ٤٨ ساعة للإجابة عن ٥ أسئلة متطابقة. لكلّ منكما محاولة واحدة، والنتيجة بينكما فقط.`,
            }),
            p &&
              jsxRuntime.jsx(`small`, {
                role: `alert`,
                children: p,
              }),
            jsxRuntime.jsxs(`button`, {
              disabled: d,
              className: `primary`,
              children: [
                jsxRuntime.jsx(IconSend, {
                  size: 17,
                }),
                `إرسال التحدّي`,
              ],
            }),
          ],
        })
      : jsxRuntime.jsxs(`div`, {
          className: `stack`,
          children: [
            jsxRuntime.jsxs(`p`, {
              children: [
                `أنت أول عضو هنا.`,
                ` `,
                room.owner === user.id
                  ? `شارك رمز دعوة المجموعة مع صديقك، ثم ارجع لاختيار التحدّي.`
                  : `انتظر انضمام صديق إلى المجموعة.`,
              ],
            }),
            jsxRuntime.jsx(`button`, {
              className: `primary`,
              onClick: () => go(`community/group/` + room.id),
              children: `العودة للمجموعة`,
            }),
          ],
        }),
  });
}
var xf = (e) =>
  e.points === e.theirs
    ? `تعادلتُما`
    : e.points > e.theirs
      ? `فزت بالجولة`
      : `فاز ` + e.rival.name;
function DuelList({ room: room, go: go, activeOnly = !1 }) {
  let [r, i] = React.useState(!1),
    a = room.duels || [],
    o = a.filter((e) => !e.finished),
    s = a.filter((e) => e.finished);
  return !o.length && (activeOnly || !s.length)
    ? null
    : jsxRuntime.jsxs(`section`, {
        className: `card duelList`,
        children: [
          jsxRuntime.jsxs(`div`, {
            className: `row between`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [
                  jsxRuntime.jsx(IconHandshake, {}),
                  `تحدّيات الأصدقاء`,
                ],
              }),
              !activeOnly &&
                s.length > 0 &&
                jsxRuntime.jsxs(`button`, {
                  className: `link`,
                  onClick: () => i(!r),
                  children: [
                    r ? `إخفاء النتائج` : `النتائج السابقة`,
                    ` (`,
                    arabicNumber(s.length),
                    `)`,
                  ],
                }),
            ],
          }),
          [...o, ...(r ? s : [])].map((n) =>
            jsxRuntime.jsxs(
              `button`,
              {
                className: `row duelLink`,
                onClick: () =>
                  go(`community/group/` + room.id + `/duel/` + n.id),
                children: [
                  jsxRuntime.jsx(Avatar, {
                    user: n.rival,
                  }),
                  jsxRuntime.jsxs(`div`, {
                    className: `grow`,
                    children: [
                      jsxRuntime.jsx(`b`, {
                        children: n.rival.name,
                      }),
                      jsxRuntime.jsx(`small`, {
                        children: sf(n.topic),
                      }),
                    ],
                  }),
                  jsxRuntime.jsx(`span`, {
                    className: `scoreTag`,
                    children: n.finished
                      ? arabicNumber(n.points) +
                        ` مقابل ` +
                        arabicNumber(n.theirs)
                      : n.done === 5
                        ? `بانتظار رفيقك`
                        : n.done
                          ? `تابع الجولة`
                          : n.sent
                            ? `ابدأ الآن`
                            : `قبول التحدّي`,
                  }),
                  jsxRuntime.jsx(IconChevronLeft, {
                    size: 16,
                  }),
                ],
              },
              n.id,
            ),
          ),
        ],
      });
}
function Cf(e) {
  let { room: t, go: n, duelId: r, initialInvite: i } = e,
    [a, o] = React.useState(
      i
        ? {
            topic: `short`,
          }
        : null,
    );
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      r
        ? jsxRuntime.jsx(
            Duel,
            {
              ...e,
              rematch: o,
            },
            r,
          )
        : jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [
              jsxRuntime.jsx(DuelList, {
                room: t,
                go: n,
              }),
              jsxRuntime.jsx(Quiz, {
                ...e,
                invite: (e) =>
                  o({
                    topic: e,
                  }),
              }),
            ],
          }),
      a &&
        jsxRuntime.jsx(Invite, {
          ...e,
          initial: a,
          close: () => o(null),
        }),
    ],
  });
}
function DuelPlayer({ player: player, count: count, points: points }) {
  return jsxRuntime.jsxs(`div`, {
    className: `duelPlayer`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row`,
        children: [
          jsxRuntime.jsx(Avatar, {
            user: player,
          }),
          jsxRuntime.jsx(`b`, {
            className: `grow`,
            children: player.name,
          }),
          jsxRuntime.jsx(`b`, {
            children:
              points == null
                ? arabicNumber(count) + ` / ٥`
                : arabicNumber(points) + ` من ٥`,
          }),
        ],
      }),
      jsxRuntime.jsx(`progress`, {
        "aria-label": `تقدّم ` + player.name,
        max: `5`,
        value: count,
      }),
    ],
  });
}
function Duel({
  duelId: duelId,
  group: group,
  q: chapters,
  read: read,
  go: go,
  rematch: rematch,
  user: user,
  refresh: refresh,
}) {
  let [c, l] = React.useState(null),
    [u, d] = React.useState(null),
    [f, p] = React.useState(!1),
    [m, h] = React.useState(``),
    [g, _] = React.useState(!1),
    v = React.useRef(0),
    y = React.useRef(!1),
    b = () => go(`community/group/` + group + `/quiz`);
  async function x(n = `view`, r = {}) {
    if (y.current) return;
    n !== `view` && ((y.current = !0), p(!0));
    let i = ++v.current;
    try {
      let a = await request(`duel`, {
        group: group,
        id: duelId,
        action: n,
        ...r,
      });
      if (i !== v.current) return;
      if (n === `cancel`) {
        (refresh(), b());
        return;
      }
      (l(a),
        d((e) => (e == null || e + 1 < a.done ? a.done : e)),
        (n === `view` && c) || h(``),
        a.finished && !c?.finished && refresh());
    } catch (e) {
      if (i !== v.current) return;
      ((e.status === 401 || e.status === 403 || e.status === 404) && l(null),
        h(errorMessage(e)));
    } finally {
      n !== `view` && ((y.current = !1), p(!1));
    }
  }
  let S = c?.finished;
  return (
    React.useEffect(() => {
      if (S) return;
      x();
      let e = setInterval(() => {
        document.hidden || x();
      }, 3e3);
      return () => {
        (clearInterval(e), v.current++);
      };
    }, [S]),
    jsxRuntime.jsxs(jsxRuntime.Fragment, {
      children: [
        jsxRuntime.jsxs(`button`, {
          className: `link backToGames`,
          onClick: b,
          children: [
            jsxRuntime.jsx(IconArrowRight, {
              size: 16,
            }),
            `كل التحدّيات`,
          ],
        }),
        c
          ? jsxRuntime.jsxs(`div`, {
              className: `duelGrid`,
              children: [
                jsxRuntime.jsxs(`aside`, {
                  className: `card duelBoard`,
                  children: [
                    jsxRuntime.jsxs(`h2`, {
                      children: [jsxRuntime.jsx(IconUsers, {}), `تحدٍّ ثنائي`],
                    }),
                    jsxRuntime.jsx(`small`, {
                      children: sf(c.topic),
                    }),
                    jsxRuntime.jsxs(`div`, {
                      className: `duelPlayers`,
                      children: [
                        jsxRuntime.jsx(DuelPlayer, {
                          player: {
                            ...user,
                            name: `أنت`,
                          },
                          count: c.done,
                          points: c.points,
                        }),
                        jsxRuntime.jsx(DuelPlayer, {
                          player: c.rival,
                          count: c.other,
                          points: c.theirs,
                        }),
                      ],
                    }),
                    S
                      ? jsxRuntime.jsxs(`div`, {
                          className: `duelOutcome`,
                          role: `status`,
                          children: [
                            jsxRuntime.jsxs(`b`, {
                              children: [jsxRuntime.jsx(IconMedal, {}), xf(c)],
                            }),
                            jsxRuntime.jsxs(`button`, {
                              className: `primary`,
                              onClick: () =>
                                rematch({
                                  topic: c.topic,
                                  friend: c.rival.id,
                                }),
                              children: [
                                jsxRuntime.jsx(IconRotateCcw, {
                                  size: 16,
                                }),
                                `جولة جديدة`,
                              ],
                            }),
                          ],
                        })
                      : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                          children: [
                            jsxRuntime.jsxs(`small`, {
                              className: `countdown`,
                              children: [
                                jsxRuntime.jsx(IconClock3, {
                                  size: 16,
                                }),
                                `تنتهي المهلة`,
                                ` `,
                                new Date(c.expires).toLocaleString(`ar-EG`, {
                                  weekday: `long`,
                                  hour: `numeric`,
                                  minute: `2-digit`,
                                }),
                              ],
                            }),
                            jsxRuntime.jsx(`p`, {
                              children:
                                c.done === 5
                                  ? `أتممت الجولة. سنُشعرك بالنتيجة عندما يُكمل رفيقك الإجابة.`
                                  : `تُحفظ كل إجابة فور اختيارها. يمكنك العودة في أي وقت قبل انتهاء المهلة.`,
                            }),
                            jsxRuntime.jsx(`button`, {
                              className: `link danger`,
                              disabled: f,
                              onClick: () => _(!0),
                              children:
                                !c.sent && !c.done
                                  ? `رفض الدعوة`
                                  : `إلغاء التحدّي`,
                            }),
                          ],
                        }),
                  ],
                }),
                jsxRuntime.jsxs(QuizCard, {
                  q: chapters,
                  read: read,
                  step: u,
                  next: d,
                  busy: f,
                  error: m,
                  topic: c.topic,
                  answers: c.answers,
                  questions: c.questions,
                  answer: (e) =>
                    x(`answer`, {
                      step: u,
                      answer: e,
                    }),
                  children: [
                    jsxRuntime.jsxs(`small`, {
                      children: [
                        jsxRuntime.jsx(IconLock, {
                          size: 14,
                        }),
                        ` النتيجة خاصة بك وبرفيقك`,
                      ],
                    }),
                    jsxRuntime.jsx(`button`, {
                      className: `link`,
                      onClick: b,
                      children: `العودة إلى تحدّيات المجموعة`,
                    }),
                  ],
                }),
              ],
            })
          : jsxRuntime.jsx(`section`, {
              className: `card`,
              children: m
                ? jsxRuntime.jsxs(`button`, {
                    className: `link`,
                    onClick: () => x(),
                    children: [m, ` · أعد المحاولة`],
                  })
                : `جارٍ فتح التحدّي…`,
            }),
        g &&
          jsxRuntime.jsx(Modal, {
            title: `إنهاء التحدّي؟`,
            close: () => _(!1),
            children: jsxRuntime.jsxs(`div`, {
              className: `stack`,
              children: [
                jsxRuntime.jsx(`p`, {
                  children: `ستُلغى الجولة وتُحذف إجاباتكما.`,
                }),
                jsxRuntime.jsx(`button`, {
                  className: `primary`,
                  onClick: () => {
                    (_(!1), x(`cancel`));
                  },
                  children: `تأكيد الإلغاء`,
                }),
              ],
            }),
          }),
      ],
    })
  );
}
export { Quiz, DuelList, Cf };

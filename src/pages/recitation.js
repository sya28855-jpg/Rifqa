import { storage } from "../services/account.js";
import {
  React,
  IconAudioLines,
  IconBookOpenCheck,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconEyeOff,
  IconEye,
  IconHeadphones,
  IconListChecks,
  IconMic,
  IconPause,
  IconPlay,
  IconRotateCcw,
  IconShieldCheck,
  IconSlidersHorizontal,
  IconSquare,
  IconTrash,
  IconTriangleExclamationPoint,
  IconVolume2,
  jsxRuntime,
} from "../vendor/icons.js";
import { arabicNumber } from "../utils/format.js";
import { IconButton, Modal } from "../components/shared.js";
import { Folio } from "../components/folio.js";
import { Em, eh, th } from "../utils/arabic.js";
import { ih, reciters, uh } from "../services/reciters.js";
var dh = {
    teacher: [
      IconBookOpenCheck,
      `المعلّم`,
      `اقرأ من المصحف. عند اختلاف كلمة، اسمعها ثم أعدها أو تجاوزها.`,
    ],
    memory: [
      IconEyeOff,
      `من الذاكرة`,
      `تختفي الآيات وتظهر الكلمات مع تلاوتك. عند التعثّر تسمع الكلمة المطلوبة.`,
    ],
    verse: [
      IconListChecks,
      `آية بآية`,
      `اقرأ الآية كاملة. إن ظهر اختلاف، أعدها قبل الانتقال إلى التالية.`,
    ],
    echo: [
      IconHeadphones,
      `استمع ثم ردّد`,
      `استمع للآية بصوت القارئ، ثم ردّدها للمراجعة قبل متابعة التلاوة.`,
    ],
  },
  fh = () => window.SpeechRecognition || window.webkitSpeechRecognition;
function TrainingOptions({
  initial: initial,
  begin: begin,
  close: close,
  location: location,
  reciter: reciter,
}) {
  let [a, o] = React.useState(initial || `teacher`),
    s = !!fh() && window.isSecureContext;
  return jsxRuntime.jsxs(Modal, {
    cls: `trainingOptions`,
    title: `خيارات التلاوة`,
    close: close,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `startPoint`,
        children: [
          jsxRuntime.jsx(IconBookOpenCheck, {
            size: 17,
          }),
          ` `,
          location,
          ` · حتى نهاية الصفحة`,
        ],
      }),
      jsxRuntime.jsx(`div`, {
        className: `recitalChoices`,
        role: `group`,
        "aria-label": `طريقة التسميع`,
        children: Object.entries(dh).map(([e, [t, n, r]]) =>
          jsxRuntime.jsxs(
            `button`,
            {
              type: `button`,
              "data-mode": e,
              "aria-pressed": e === a,
              onClick: () => o(e),
              children: [
                jsxRuntime.jsx(`span`, {
                  children: jsxRuntime.jsx(t, {
                    size: 21,
                  }),
                }),
                jsxRuntime.jsxs(`div`, {
                  children: [
                    jsxRuntime.jsx(`strong`, {
                      children: n,
                    }),
                    jsxRuntime.jsx(`small`, {
                      children:
                        e === `echo`
                          ? r.replace(`القارئ`, reciters[reciter][1])
                          : r,
                    }),
                  ],
                }),
                jsxRuntime.jsx(`i`, {
                  "aria-hidden": `true`,
                  children:
                    a === e &&
                    jsxRuntime.jsx(IconCheck, {
                      size: 14,
                      strokeWidth: 3,
                    }),
                }),
              ],
            },
            e,
          ),
        ),
      }),
      jsxRuntime.jsx(`small`, {
        className: `trainingNote`,
        children: s
          ? `قد يرسل المتصفّح صوتك إلى خدمة التعرّف على الكلام. المقارنة تقريبية للكلمات ولا تقيّم التجويد.`
          : `التعرّف على الكلام غير متاح هنا. جرّب متصفح Chrome عبر اتصال آمن أو استخدم التسجيل الذاتي.`,
      }),
      jsxRuntime.jsxs(`div`, {
        className: `trainingButtons`,
        children: [
          jsxRuntime.jsxs(`button`, {
            className: `primary`,
            disabled: !s,
            onClick: () => begin(a),
            children: [
              jsxRuntime.jsx(IconMic, {
                size: 19,
              }),
              ` ابدأ التسميع`,
            ],
          }),
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: () => begin(null),
            children: [
              jsxRuntime.jsx(IconAudioLines, {
                size: 16,
              }),
              ` التسجيل والمراجعة الذاتية`,
            ],
          }),
        ],
      }),
    ],
  });
}
var mh = (e) => String(e).padStart(3, `0`);
function hh(e, t, n, r) {
  let i = new Audio(),
    a = 0,
    o = !0,
    s;
  function c() {
    ((o = !1),
      clearTimeout(s),
      (i.onended =
        i.onerror =
        i.ontimeupdate =
        i.onplaying =
        i.onwaiting =
          null),
      i.pause(),
      i.removeAttribute(`src`),
      i.load());
  }
  function l() {
    o && (c(), n());
  }
  function u() {
    (clearTimeout(s), (s = setTimeout(() => d(), 15e3)));
  }
  function d(n = !1) {
    if (!o) return;
    if (n || a === e.length) {
      (c(), r());
      return;
    }
    let f = ++a;
    ((i.onended = l),
      (i.onerror = () => {
        f === a && d();
      }),
      (i.onplaying = () => clearTimeout(s)),
      (i.onwaiting = u),
      (i.ontimeupdate = () => {
        t?.end && !i.seeking && i.currentTime * 1e3 >= t.end && l();
      }),
      u(),
      (i.src = e[f - 1]),
      t && (i.currentTime = t.start / 1e3),
      i.play().catch((e) => {
        f === a &&
          o &&
          e.name !== `AbortError` &&
          d(e.name === `NotAllowedError`);
      }));
  }
  return (d(), c);
}
var gh = {
  "not-allowed": `اسمح باستخدام الميكروفون من إعدادات الموقع ثم أعد المحاولة.`,
  "service-not-allowed": `تعذّر الوصول لخدمة التعرّف على الكلام في المتصفّح.`,
  "audio-capture": `تحقّق من توصيل الميكروفون والسماح باستخدامه.`,
  "language-not-supported": `التعرّف على العربية غير متاح في هذا المتصفّح.`,
  "no-speech": `لم نسمع تلاوة واضحة. جرّب مجددًا.`,
  network: `تعذّر الاتصال بخدمة التعرّف على الكلام.`,
};
function _h(e, t, n, r, i, a) {
  let o = !0,
    s,
    c,
    l,
    u;
  function d() {
    if (((o = !1), clearTimeout(c), clearTimeout(l), s)) {
      s.onstart = s.onresult = s.onerror = s.onend = null;
      try {
        s.abort();
      } catch {}
    }
  }
  function f() {
    o &&
      (d(),
      u?.issues.length
        ? r(u.issues[0])
        : u?.matches === e.length
          ? i()
          : a(gh[`no-speech`]));
  }
  function p(e) {
    o &&
      (d(),
      a(gh[e] || `تعذّر بدء التعرّف على الكلام. يمكنك استخدام التسجيل الذاتي.`));
  }
  try {
    ((s = new (fh())()),
      (s.lang = `ar-SA`),
      (s.continuous = !0),
      (s.interimResults = !0),
      (s.onstart = () => {
        o && n(0, !0);
      }),
      (s.onerror = (e) => p(e.error)),
      (s.onend = f),
      (s.onresult = (r) => {
        if (!o) return;
        clearTimeout(c);
        let i = Array.from(r.results);
        u = eh(e, i.map((e) => e[0].transcript.trim()).join(` `), !1, t);
        let a = u?.issues[0],
          s = a ? Math.min(a.pos ?? a.after, e.length - 1) : u?.matches || 0;
        if ((n(s, !0), a || s === e.length)) {
          let e = i.at(-1)?.isFinal;
          c = setTimeout(f, e ? 120 : a ? 1250 : 620);
        }
      }),
      (l = setTimeout(() => p(`no-speech`), 18e4)),
      s.start());
  } catch {
    p();
  }
  return d;
}
function Training({
  mode: mode,
  book: book,
  q: chapters,
  index: index,
  page: page,
  reciter: reciter,
  onProgress: onProgress,
  options: options,
  close: close,
  record: record,
}) {
  let u = book.pages[page - 1].end,
    d = mode === `teacher` || mode === `memory`,
    f = mode === `echo` ? `sample` : `listen`,
    [p, m] = React.useState({
      n: index,
      phase: f,
      offset: 0,
    }),
    { n: h, phase: g, offset: _, reason: v } = p,
    [y, b] = React.useState(0),
    [x, S] = React.useState(!1),
    C = book.verses[h],
    w = React.useMemo(() => Em(C.key, C.text), [C]),
    T = g === `finished` ? w.length : _ + y,
    ee = d ? Math.min(T, w.length - 1) : 0,
    E = (e, t = _, n = ``) => {
      (b(0),
        S(!1),
        m({
          n: h,
          phase: e,
          offset: t,
          reason: n,
        }));
    };
  function D() {
    (b(0),
      S(!1),
      m(
        h === u
          ? {
              n: h,
              phase: `finished`,
              offset: 0,
            }
          : {
              n: h + 1,
              phase: f,
              offset: 0,
            },
      ));
  }
  function O(e = !1) {
    let t = d ? _ + Number(e) : 0;
    t >= w.length ? D() : E(`listen`, t);
  }
  (React.useLayoutEffect(() => {
    onProgress({
      training: mode,
      current: h,
      matched: T,
      done: g === `finished`,
    });
  }, [mode, h, T, g, onProgress]),
    React.useEffect(() => {
      let e = () => {
        document.hidden &&
          [`sample`, `cue`, `listen`].includes(g) &&
          E(`paused`, ee);
      };
      return (
        document.addEventListener(`visibilitychange`, e),
        () => document.removeEventListener(`visibilitychange`, e)
      );
    }, [p, ee]),
    React.useEffect(() => {
      if (g === `sample`) {
        let e = ih(reciter, C.s, C.a);
        return hh(
          uh(C.s, C.a, h, reciter),
          e,
          () => E(`listen`),
          () =>
            E(
              `noSample`,
              0,
              `تعذّر تشغيل الآية. تحقّق من الاتصال ثم اضغط للاستماع.`,
            ),
        );
      }
      if (g === `cue`)
        return hh(
          [
            (function (e, t) {
              return (
                `https://audio.qurancdn.com/wbw/` +
                [e.s, e.a, t + 1].map(mh).join(`_`) +
                `.mp3`
              );
            })(C, _),
          ],
          null,
          () => E(`review`),
          () => E(`review`, _, `تعذّر تشغيل الكلمة`),
        );
      if (g === `listen`)
        return _h(
          w.slice(_),
          _ ? `` : C.key,
          (e, t) => {
            (S(t), b(e));
          },
          (e) => {
            let t = Math.min(w.length - 1, _ + (e.pos ?? e.after));
            E(d ? `cue` : `review`, t);
          },
          D,
          (e) => E(`error`, _, e),
        );
    }, [p, w, reciter, mode]));
  let k = g === `listen` || g === `sample`,
    A = g === `cue` || g === `review`,
    j = {
      listen: x
        ? _ && mode !== `memory`
          ? `تابع من كلمة «` + w[_].label + `»`
          : mode === `echo`
            ? `دورك الآن، ردّد الآية`
            : _
              ? `تابع من موضع التوقّف`
              : `أستمع إليك الآن`
        : `جارٍ فتح الميكروفون…`,
      sample: `استمع إلى ` + reciters[reciter][1],
      paused: `التسميع متوقّف مؤقتًا`,
      finished: `أتممت التدرّب حتى نهاية الصفحة`,
      review: (v || `راجِع كلمة`) + ` «` + w[_].label + `»`,
      cue: `استمع للكلمة «` + w[_].label + `»`,
      noSample: v,
      error: v,
    }[g];
  return jsxRuntime.jsxs(`section`, {
    className: `voiceDock trainingDock`,
    "aria-label": `تسميع الصفحة`,
    "data-phase": g,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `trainingBar`,
        children: [
          jsxRuntime.jsxs(`button`, {
            className: `modeSwitch`,
            "aria-label": `تغيير طريقة التسميع`,
            onClick: options,
            children: [
              jsxRuntime.jsx(IconSlidersHorizontal, {
                size: 17,
              }),
              ` `,
              dh[mode][1],
            ],
          }),
          jsxRuntime.jsxs(`b`, {
            children: [chapters[C.s - 1].name, ` · `, arabicNumber(C.a)],
          }),
          jsxRuntime.jsxs(`small`, {
            children: [
              arabicNumber(Math.min(T, w.length)),
              ` من `,
              arabicNumber(w.length),
            ],
          }),
        ],
      }),
      jsxRuntime.jsx(`progress`, {
        "aria-label": `تقدّم الآية`,
        max: w.length,
        value: T,
      }),
      jsxRuntime.jsxs(`div`, {
        className: `turnControls`,
        children: [
          jsxRuntime.jsxs(`strong`, {
            role: `status`,
            children: [
              g === `listen` &&
                x &&
                jsxRuntime.jsx(IconMic, {
                  size: 18,
                }),
              ` `,
              j,
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            children: [
              k &&
                jsxRuntime.jsxs(`button`, {
                  onClick: () => E(`paused`, ee),
                  children: [jsxRuntime.jsx(IconPause, {}), ` إيقاف مؤقت`],
                }),
              g === `finished` &&
                jsxRuntime.jsxs(`button`, {
                  onClick: close,
                  children: [jsxRuntime.jsx(IconCheck, {}), ` العودة للقراءة`],
                }),
              A &&
                jsxRuntime.jsxs(jsxRuntime.Fragment, {
                  children: [
                    jsxRuntime.jsx(`button`, {
                      className: `primary`,
                      onClick: () => O(),
                      children: d ? `أعد الكلمة` : `أعد الآية`,
                    }),
                    d &&
                      jsxRuntime.jsx(`button`, {
                        onClick: () => O(!0),
                        children: `تجاوز`,
                      }),
                    d &&
                      jsxRuntime.jsx(`button`, {
                        "aria-label": `اسمع الكلمة`,
                        onClick: () => E(`cue`),
                        children: jsxRuntime.jsx(IconVolume2, {}),
                      }),
                  ],
                }),
              mode === `echo` &&
                ![`sample`, `finished`].includes(g) &&
                jsxRuntime.jsxs(`button`, {
                  onClick: () => E(`sample`, 0),
                  children: [
                    jsxRuntime.jsx(IconHeadphones, {}),
                    ` أعد الاستماع`,
                  ],
                }),
              [`paused`, `error`, `noSample`].includes(g) &&
                jsxRuntime.jsxs(`button`, {
                  onClick: () => O(),
                  children: [
                    jsxRuntime.jsx(IconPlay, {}),
                    ` `,
                    g === `error` ? `حاول مجددًا` : `ابدأ القراءة`,
                  ],
                }),
              g === `error` &&
                jsxRuntime.jsx(`button`, {
                  onClick: record,
                  children: `تسجيل ذاتي`,
                }),
              d &&
                k &&
                jsxRuntime.jsxs(`button`, {
                  "aria-label": `تلميح بالكلمة التالية`,
                  onClick: () => E(`cue`, Math.min(T, w.length - 1)),
                  children: [jsxRuntime.jsx(IconVolume2, {}), ` تلميح`],
                }),
              g === `finished` &&
                jsxRuntime.jsxs(`button`, {
                  onClick: () =>
                    m({
                      n: index,
                      phase: f,
                      offset: 0,
                    }),
                  children: [jsxRuntime.jsx(IconRotateCcw, {}), ` تكرار`],
                }),
            ],
          }),
        ],
      }),
    ],
  });
}
function VoiceInput({
  Recognition: Recognition,
  fullPage = !1,
  onStart: onStart,
  onWords: onWords,
  onWarning: onWarning,
  onStopping: onStopping,
  onComplete: onComplete,
  onFailure: onFailure,
}) {
  let c,
    l,
    u,
    d,
    f,
    p,
    m = !1,
    h = !1,
    g = !1,
    _ = !Recognition,
    v = ``,
    y = [],
    b,
    x = 0;
  function S() {
    c?.getTracks().forEach((e) => e.stop());
  }
  function C() {
    if (!h) {
      ((h = !0),
        clearTimeout(b),
        clearTimeout(d),
        clearTimeout(f),
        l?.state === `recording` && l.stop(),
        S());
      try {
        u?.abort();
      } catch {}
    }
  }
  function w(e) {
    h || (C(), onFailure(e));
  }
  function T() {
    if (h || !g || !_) return;
    let e = new Blob(y, {
      type: l.mimeType || y[0]?.type,
    });
    if (!e.size) return w(`لم يصل أي صوت من الميكروفون. أعد المحاولة.`);
    (C(), onComplete(e, v));
  }
  function ee() {
    if (!(h || m)) {
      if (!p) return w(`أُلغي طلب التسجيل. حاول مجددًا.`);
      if (
        ((m = !0),
        onStopping(),
        clearTimeout(b),
        clearTimeout(d),
        l.state === `recording` && l.stop(),
        S(),
        !_ && !u && (_ = !0),
        !_)
      ) {
        f = setTimeout(() => {
          ((_ = !0), T());
        }, 2200);
        try {
          u.stop();
        } catch {
          _ = !0;
        }
      }
      T();
    }
  }
  function E(e) {
    h ||
      _ ||
      ((_ = !0),
      fullPage || ((v = ``), onWords(``)),
      onWarning(
        {
          network: `تعذّر الاتصال بخدمة التعرّف على الكلام.`,
          "no-speech": `لم يلتقط المتصفح كلامًا واضحًا.`,
          "not-allowed": `لم يسمح المتصفح بالتعرّف على الكلام.`,
          "language-not-supported": `التعرّف على العربية غير متاح في هذا المتصفح.`,
        }[e] || `تعذّر التعرّف على الكلام في هذا المتصفح.`,
      ),
      T());
  }
  function D() {
    try {
      let n = v,
        i = (u = new Recognition());
      ((u.lang = `ar-SA`),
        (u.continuous = !0),
        (u.interimResults = !0),
        (u.onresult = (e) => {
          h ||
            _ ||
            u !== i ||
            ((v = [
              n,
              Array.from(e.results, (e) => e[0].transcript.trim())
                .join(` `)
                .trim(),
            ]
              .filter(Boolean)
              .join(` `)),
            onWords(v));
        }),
        (u.onerror = (e) => {
          u !== i || (fullPage && e.error === `no-speech`) || E(e.error);
        }),
        (u.onend = () => {
          if (!(h || _ || u !== i)) {
            if (fullPage && !m) {
              if ((x = n === v ? x + 1 : 0) > 3) return E(`no-speech`);
              ((u = null),
                (b = setTimeout(() => {
                  !h && !m && D();
                }, 160)));
            } else {
              if (!v) return E(`no-speech`);
              ((_ = !0), m || ee(), T());
            }
          }
        }),
        u.start());
    } catch {
      E();
    }
  }
  return {
    start: async function () {
      try {
        if (
          ((c = await navigator.mediaDevices.getUserMedia({
            audio: !0,
          })),
          h)
        )
          return S();
        ((l = new MediaRecorder(c)),
          (l.ondataavailable = (e) => {
            !h && e.data.size && y.push(e.data);
          }),
          (l.onerror = () =>
            w(`انقطع التسجيل. تحقّق من الميكروفون ثم حاول مجددًا.`)),
          (l.onstop = () => {
            ((g = !0), m || ee(), T());
          }),
          l.start(),
          (p = performance.now()),
          (d = setTimeout(ee, fullPage ? 9e5 : 18e4)),
          onStart(),
          Recognition && D());
      } catch (e) {
        w(
          {
            NotAllowedError: `لم يُسمح بالوصول إلى الميكروفون. اسمح به من إعدادات الموقع ثم أعد المحاولة.`,
            NotFoundError: `لم يُعثر على ميكروفون. وصّل ميكروفونًا ثم حاول مجددًا.`,
            NotReadableError: `الميكروفون مشغول. أغلق أي تطبيق يستخدمه ثم أعد المحاولة.`,
          }[e.name] ||
            `تعذّر بدء التسجيل. افتح الموقع في متصفح يدعم التسجيل الصوتي.`,
        );
      }
    },
    stop: ee,
    dispose: C,
  };
}
var bh = (e) =>
  [Math.floor(e / 60), e % 60].map((e) => String(e).padStart(2, `0`)).join(`:`);
function xh() {
  let [e, t] = React.useState(0);
  return (
    React.useEffect(() => {
      let e = performance.now(),
        n = setInterval(
          () => t(Math.floor((performance.now() - e) / 1e3)),
          500,
        );
      return () => clearInterval(n);
    }, []),
    jsxRuntime.jsx(`b`, {
      dir: `ltr`,
      children: bh(e),
    })
  );
}
function VoiceReplay({ clip: clip, remove: remove }) {
  let n = React.useRef();
  return (
    React.useEffect(() => {
      let t = n.current,
        r = URL.createObjectURL(clip);
      return (
        (t.src = r),
        () => {
          (t.pause(),
            t.removeAttribute(`src`),
            t.load(),
            URL.revokeObjectURL(r));
        }
      );
    }, [clip]),
    jsxRuntime.jsxs(`div`, {
      className: `voiceReplay`,
      children: [
        jsxRuntime.jsxs(`div`, {
          className: `row between`,
          children: [
            jsxRuntime.jsx(`b`, {
              children: `استمع إلى تسجيلك`,
            }),
            jsxRuntime.jsx(IconButton, {
              label: `حذف التسجيل`,
              onClick: remove,
              children: jsxRuntime.jsx(IconTrash, {}),
            }),
          ],
        }),
        jsxRuntime.jsx(`audio`, {
          "aria-label": `تسجيل تلاوتي`,
          controls: !0,
          ref: n,
          dir: `ltr`,
        }),
      ],
    })
  );
}
function Ch(e) {
  return e.kind === `extra`
    ? `كلمة إضافية محتملة «` + e.heard + `»`
    : `راجع «` +
        e.expected +
        `»` +
        (e.kind === `missing`
          ? ` لم يلتقطها المتصفح`
          : `، التقط المتصفح «` + e.heard + `»`);
}
function wh({
  close: close,
  index: index,
  firstVerse: firstVerse,
  lastVerse: lastVerse,
  stepVerse: stepVerse,
  ...a
}) {
  let o = !!a.onRehearsal,
    [s, c] = React.useState(o),
    l = window.SpeechRecognition || window.webkitSpeechRecognition,
    [u, d] = React.useState(
      () => !o && !!l && storage.getItem(`voiceRecognition`) !== `off`,
    ),
    f = jsxRuntime.jsx(
      Recitation,
      {
        ...a,
        fullPage: s,
        setFullPage: c,
        automatic: u,
        enable: function (e) {
          (d(e), storage.setItem(`voiceRecognition`, e ? `on` : `off`));
        },
        Recognition: l,
        index: index,
        firstVerse: firstVerse,
        lastVerse: lastVerse,
        stepVerse: stepVerse,
      },
      a.id + s,
    );
  return o
    ? jsxRuntime.jsx(`div`, {
        className: `voiceDock`,
        role: `region`,
        "aria-label": `التسميع التفاعلي`,
        children: f,
      })
    : jsxRuntime.jsxs(Modal, {
        title: `التسميع التفاعلي`,
        cls: `voiceDialog` + (s ? ` pageVoice` : ``),
        heading: jsxRuntime.jsxs(jsxRuntime.Fragment, {
          children: [jsxRuntime.jsx(IconMic, {}), `التسميع التفاعلي`],
        }),
        close: close,
        children: [f, ` `],
      });
}
function PageScore({
  onRehearsal: onRehearsal,
  tajweed: tajweed,
  book: book,
  q: chapters,
  page: page,
  verses: verses,
  progress: progress,
  done: done,
  automatic: automatic,
  warning: warning,
  listening: listening,
}) {
  let [d, f] = React.useState(!1),
    [p, m] = React.useState(!1),
    { completed: h, matched: g } = progress,
    _ = verses[h],
    v = verses.length;
  (React.useEffect(() => {
    f(!1);
  }, [h]),
    React.useEffect(() => {
      done || m(!1);
    }, [done]));
  let y = done && p,
    b = y ? v : h;
  return (
    React.useLayoutEffect(() => {
      onRehearsal?.({
        completed: b,
      });
    }, [onRehearsal, b]),
    jsxRuntime.jsxs(jsxRuntime.Fragment, {
      children: [
        !onRehearsal &&
          jsxRuntime.jsx(`div`, {
            className: `pageStage practiceSheet`,
            children: jsxRuntime.jsx(Folio, {
              tajweed: tajweed,
              book: book,
              q: chapters,
              index: book.pages[page - 1].start,
              zoom: 100,
              rehearsal: {
                completed: y ? v : h,
              },
            }),
          }),
        jsxRuntime.jsxs(`div`, {
          className: `pageScore`,
          children: [
            jsxRuntime.jsxs(`div`, {
              className: `row between`,
              children: [
                jsxRuntime.jsxs(`b`, {
                  children: [`صفحة `, arabicNumber(page)],
                }),
                jsxRuntime.jsxs(`span`, {
                  "aria-live": `polite`,
                  children: [
                    `الآيات المطابقة`,
                    ` `,
                    jsxRuntime.jsxs(`bdi`, {
                      dir: `ltr`,
                      children: [arabicNumber(h), ` / `, arabicNumber(v)],
                    }),
                  ],
                }),
              ],
            }),
            jsxRuntime.jsx(`progress`, {
              value: h,
              max: v,
            }),
            _
              ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
                  children: [
                    jsxRuntime.jsxs(`div`, {
                      className: `row between`,
                      children: [
                        jsxRuntime.jsxs(`b`, {
                          children: [
                            chapters[_.s - 1].name,
                            ` · الآية `,
                            arabicNumber(_.a),
                          ],
                        }),
                        !done &&
                          jsxRuntime.jsx(`button`, {
                            className: `link`,
                            onClick: () => f(!d),
                            children: d ? `إخفاء التلميح` : `تلميح`,
                          }),
                      ],
                    }),
                    d &&
                      !done &&
                      jsxRuntime.jsx(`div`, {
                        className: `voiceHint`,
                        children: _.words[g]?.label,
                      }),
                    !listening &&
                      !done &&
                      jsxRuntime.jsx(`small`, {
                        children: automatic
                          ? `ابدأ من أول الصفحة. تظهر كل آية في مكانها بعد مطابقة كلماتها كاملة.`
                          : `سجّل تلاوتك من أول الصفحة، ثم أظهر النص للمراجعة بنفسك.`,
                      }),
                    listening &&
                      automatic &&
                      !warning &&
                      jsxRuntime.jsxs(`small`, {
                        children: [
                          `التقط المتصفح `,
                          arabicNumber(g),
                          ` من `,
                          arabicNumber(_.words.length),
                          ` كلمة في هذه الآية.`,
                        ],
                      }),
                    done &&
                      jsxRuntime.jsx(`button`, {
                        className: `link`,
                        onClick: () => m(!p),
                        children: p
                          ? `العودة إلى النتيجة`
                          : `إظهار الصفحة للمراجعة`,
                      }),
                  ],
                })
              : jsxRuntime.jsxs(`div`, {
                  className: `voiceMatch`,
                  role: `status`,
                  children: [
                    jsxRuntime.jsx(IconCircleCheck, {}),
                    `اكتملت مطابقة كلمات الصفحة`,
                  ],
                }),
          ],
        }),
      ],
    })
  );
}
function Recitation({
  tajweed: tajweed,
  onRehearsal: onRehearsal,
  fullPage: fullPage,
  setFullPage: setFullPage,
  book: book,
  q: chapters,
  page: page,
  id: id,
  text: text,
  chapter: chapter,
  a: verseNumber,
  automatic: automatic,
  enable: enable,
  Recognition: Recognition,
  index: index,
  firstVerse: firstVerse,
  lastVerse: lastVerse,
  stepVerse: stepVerse,
}) {
  let v = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder),
    [y, b] = React.useState(`idle`),
    [x, S] = React.useState(``),
    [C, w] = React.useState(``),
    [T, ee] = React.useState(null),
    [E, D] = React.useState(!1),
    O = React.useRef(null),
    k = React.useMemo(() => Em(id, text), [id, text]),
    A = y === `done`,
    j = y === `recording`,
    te = j || y === `requesting` || y === `stopping`,
    ne = React.useMemo(() => {
      if (!fullPage) return [];
      let { start: e, end: t } = book.pages[page - 1];
      return book.verses.slice(e, t + 1).map((e) => ({
        ...e,
        words: Em(e.key, e.text),
      }));
    }, [book, page, fullPage]),
    re = React.useMemo(() => (fullPage ? th(ne, C) : null), [ne, C, fullPage]);
  React.useEffect(() => {
    if (j && fullPage && re.completed === ne.length) {
      let e = setTimeout(() => O.current?.stop(), 1e3);
      return () => clearTimeout(e);
    }
  }, [re, fullPage, j, ne]);
  let M = React.useMemo(
      () => (fullPage ? null : eh(k, C, A, id)),
      [k, C, A, id, fullPage],
    ),
    ie = A && !!M,
    ae = j && M?.matches === k.length && !M.issues.length;
  (React.useEffect(() => {
    ae && onRehearsal && D(!0);
  }, [ae, onRehearsal]),
    React.useLayoutEffect(() => {
      fullPage ||
        onRehearsal?.({
          only: index,
          show: E,
        });
    }, [onRehearsal, fullPage, index, E]));
  let oe = M?.issues[0],
    se = re?.mismatch
      ? `لم تتطابق الكلمات. أعد الآية ` +
        arabicNumber(ne[re.completed].a) +
        ` من بدايتها.`
      : oe && Ch(oe),
    [ce, le] = React.useState(``);
  (React.useEffect(() => {
    if (!j || !se) {
      le(``);
      return;
    }
    let e = setTimeout(() => le(se), 850);
    return () => clearTimeout(e);
  }, [se, j]),
    React.useEffect(() => {
      let e = () => {
        document.hidden && O.current && O.current.stop();
      };
      return (
        document.addEventListener(`visibilitychange`, e),
        () => {
          (document.removeEventListener(`visibilitychange`, e),
            O.current?.dispose());
        }
      );
    }, []));
  function ue() {
    (O.current?.dispose(),
      (O.current = null),
      b(`idle`),
      w(``),
      ee(null),
      le(``),
      S(``),
      D(!1));
  }
  return jsxRuntime.jsxs(`div`, {
    className: `voiceBody`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `scopeChoice`,
        role: `group`,
        "aria-label": `نطاق التسميع`,
        children: [
          jsxRuntime.jsx(`button`, {
            "aria-pressed": !fullPage,
            disabled: te,
            onClick: () => setFullPage(!1),
            children: `آية واحدة`,
          }),
          jsxRuntime.jsx(`button`, {
            "aria-pressed": fullPage,
            disabled: te,
            onClick: () => setFullPage(!0),
            children: `صفحة كاملة`,
          }),
        ],
      }),
      fullPage
        ? jsxRuntime.jsx(PageScore, {
            onRehearsal: onRehearsal,
            tajweed: tajweed,
            book: book,
            q: chapters,
            page: page,
            verses: ne,
            progress: re,
            done: A,
            automatic: automatic,
            warning: x,
            listening: j,
          })
        : jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [
              jsxRuntime.jsxs(`div`, {
                className: `voiceNav`,
                children: [
                  jsxRuntime.jsx(IconButton, {
                    label: `تسميع الآية السابقة`,
                    disabled: te || index <= firstVerse,
                    onClick: () => stepVerse(-1),
                    children: jsxRuntime.jsx(IconChevronRight, {}),
                  }),
                  jsxRuntime.jsxs(`b`, {
                    children: [
                      `سورة `,
                      chapter,
                      ` · الآية `,
                      arabicNumber(verseNumber),
                    ],
                  }),
                  jsxRuntime.jsx(IconButton, {
                    label: `تسميع الآية التالية`,
                    disabled: te || index >= lastVerse,
                    onClick: () => stepVerse(1),
                    children: jsxRuntime.jsx(IconChevronLeft, {}),
                  }),
                ],
              }),
              jsxRuntime.jsxs(`section`, {
                className: `voiceCard`,
                children: [
                  E && (!onRehearsal || A)
                    ? jsxRuntime.jsx(`div`, {
                        className: `voiceVerse`,
                        lang: `ar`,
                        children: k.map(({ label: e }, t) =>
                          jsxRuntime.jsxs(
                            React.Fragment,
                            {
                              children: [
                                jsxRuntime.jsx(`span`, {
                                  "data-result": M?.states[t],
                                  children: e,
                                }),
                                ` `,
                              ],
                            },
                            t,
                          ),
                        ),
                      })
                    : !onRehearsal &&
                      jsxRuntime.jsxs(`div`, {
                        className: `voiceMask`,
                        children: [
                          jsxRuntime.jsx(IconAudioLines, {
                            size: 30,
                          }),
                          jsxRuntime.jsx(`b`, {
                            children: j
                              ? `سمّع الآية من حفظك`
                              : `الآية مخفيّة للتسميع`,
                          }),
                          jsxRuntime.jsx(`div`, {
                            className: `voiceDots`,
                            children: k.map((e, t) =>
                              jsxRuntime.jsx(
                                `i`,
                                {
                                  "data-result": M?.states[t],
                                },
                                t,
                              ),
                            ),
                          }),
                        ],
                      }),
                  jsxRuntime.jsxs(`button`, {
                    className: `link`,
                    onClick: () => D(!E),
                    children: [
                      E
                        ? jsxRuntime.jsx(IconEyeOff, {
                            size: 17,
                          })
                        : jsxRuntime.jsx(IconEye, {
                            size: 17,
                          }),
                      E ? `إخفاء نص الآية` : `إظهار نص الآية`,
                    ],
                  }),
                ],
              }),
            ],
          }),
      jsxRuntime.jsx(`div`, {
        className: `voiceActions`,
        children: v
          ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
              children: [
                j &&
                  jsxRuntime.jsxs(`div`, {
                    role: `status`,
                    className: `voiceLive`,
                    children: [
                      jsxRuntime.jsx(`i`, {}),
                      `جارٍ التسجيل `,
                      jsxRuntime.jsx(xh, {}),
                    ],
                  }),
                j &&
                  ce &&
                  ce === se &&
                  jsxRuntime.jsxs(`div`, {
                    className: `voiceReview`,
                    role: `alert`,
                    children: [
                      jsxRuntime.jsx(IconTriangleExclamationPoint, {}),
                      ce,
                    ],
                  }),
                A &&
                  re?.mismatch &&
                  jsxRuntime.jsx(`div`, {
                    role: `alert`,
                    className: `voiceReview`,
                    children: se,
                  }),
                ie &&
                  (oe
                    ? jsxRuntime.jsxs(`div`, {
                        className: `voiceReview`,
                        role: `alert`,
                        children: [
                          jsxRuntime.jsxs(`b`, {
                            children: [
                              jsxRuntime.jsx(IconTriangleExclamationPoint, {}),
                              `مواضع تحتاج إلى مراجعة · `,
                              arabicNumber(M.issues.length),
                            ],
                          }),
                          jsxRuntime.jsx(`ul`, {
                            children: M.issues.map((e, t) =>
                              jsxRuntime.jsx(
                                `li`,
                                {
                                  children: Ch(e),
                                },
                                t,
                              ),
                            ),
                          }),
                        ],
                      })
                    : jsxRuntime.jsxs(`div`, {
                        className: `voiceMatch`,
                        role: `status`,
                        children: [
                          jsxRuntime.jsx(IconCircleCheck, {}),
                          `تطابقت الكلمات التي التقطها المتصفح مع الآية`,
                        ],
                      })),
                x &&
                  jsxRuntime.jsxs(`div`, {
                    role: `alert`,
                    className: `voiceReview`,
                    children: [
                      x,
                      ` `,
                      y !== `failed` && `يمكنك مراجعة التسجيل بنفسك.`,
                    ],
                  }),
                A &&
                  automatic &&
                  !x &&
                  (fullPage ? !C : !M) &&
                  jsxRuntime.jsx(`small`, {
                    role: `status`,
                    children: `لم تُلتقط كلمات عربية واضحة للمقارنة. استمع إلى تسجيلك ثم أعد المحاولة.`,
                  }),
                A &&
                  C &&
                  jsxRuntime.jsxs(`details`, {
                    className: `voiceText`,
                    children: [
                      jsxRuntime.jsx(`summary`, {
                        children: `ما التقطه المتصفح`,
                      }),
                      jsxRuntime.jsx(`p`, {
                        children: C,
                      }),
                    ],
                  }),
                T &&
                  jsxRuntime.jsx(VoiceReplay, {
                    clip: T,
                    remove: ue,
                  }),
                !te &&
                  jsxRuntime.jsxs(`div`, {
                    className: `voiceOptions`,
                    children: [
                      Recognition
                        ? jsxRuntime.jsxs(`label`, {
                            children: [
                              jsxRuntime.jsx(`input`, {
                                type: `checkbox`,
                                checked: automatic,
                                onChange: (e) => enable(e.target.checked),
                              }),
                              ` `,
                              fullPage
                                ? `كشف الآيات تلقائيًا والتنبيه عند الاختلاف`
                                : `تنبيه عند اختلاف الكلمات`,
                            ],
                          })
                        : jsxRuntime.jsx(`small`, {
                            children: `هذا المتصفح يدعم التسجيل فقط. جرّب Chrome مع اتصال بالإنترنت للتنبيه التلقائي.`,
                          }),
                      automatic &&
                        jsxRuntime.jsx(`small`, {
                          children: `قد يرسل المتصفح الصوت إلى خدمة التعرّف على الكلام. التنبيهات تقريبية ولا تقيّم التجويد أو الحركات.`,
                        }),
                    ],
                  }),
                y === `requesting`
                  ? jsxRuntime.jsx(`button`, {
                      className: `outline`,
                      onClick: ue,
                      children: `بانتظار إذن الميكروفون · إلغاء`,
                    })
                  : te
                    ? jsxRuntime.jsxs(`button`, {
                        className: `primary voiceStop`,
                        disabled: !j,
                        onClick: () => O.current.stop(),
                        children: [
                          jsxRuntime.jsx(IconSquare, {
                            size: 16,
                            fill: `currentColor`,
                          }),
                          j ? `إنهاء التسميع` : `جارٍ تجهيز التسجيل…`,
                        ],
                      })
                    : jsxRuntime.jsxs(`button`, {
                        className: `primary voiceStart`,
                        onClick: function () {
                          (ue(),
                            b(`requesting`),
                            (O.current = VoiceInput({
                              fullPage: fullPage,
                              Recognition: automatic ? Recognition : null,
                              onStart: () => b(`recording`),
                              onStopping: () => b(`stopping`),
                              onWords: w,
                              onWarning: S,
                              onFailure: (e) => {
                                (S(e), b(`failed`));
                              },
                              onComplete: (e, t) => {
                                (ee(e), w(t), D(!0), b(`done`));
                              },
                            })),
                            O.current.start());
                        },
                        children: [
                          A
                            ? jsxRuntime.jsx(IconRotateCcw, {})
                            : jsxRuntime.jsx(IconMic, {}),
                          A
                            ? `إعادة التسميع`
                            : automatic
                              ? `ابدأ التسميع`
                              : `ابدأ التسجيل`,
                        ],
                      }),
                jsxRuntime.jsxs(`small`, {
                  className: `voicePrivacy`,
                  children: [
                    jsxRuntime.jsx(IconShieldCheck, {
                      size: 16,
                    }),
                    `يُحذف التسجيل عند الإغلاق أو الانتقال أو الإعادة.`,
                  ],
                }),
              ],
            })
          : jsxRuntime.jsx(`p`, {
              role: `alert`,
              children: `التسجيل غير متاح هنا. افتح الموقع مباشرةً عبر HTTPS في متصفح يدعم الميكروفون والتسجيل الصوتي.`,
            }),
      }),
    ],
  });
}
export { TrainingOptions, Training, wh };

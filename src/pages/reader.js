import { mediaFile } from "../utils/assets.js";
import { storage } from "../services/account.js";
import {
  React,
  IconArrowLeft,
  IconArrowRight,
  IconBookOpenText,
  IconBookOpen,
  IconBookmark,
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconEyeOff,
  IconEye,
  IconHourglass,
  IconMaximize2,
  IconMenu,
  IconMic,
  IconPause,
  IconPlay,
  IconRepeat2,
  IconSearch,
  IconSettings2,
  IconShare2,
  IconSkipBack,
  IconSkipForward,
  IconSlidersHorizontal,
  IconSquare,
  jsxRuntime,
} from "../vendor/icons.js";
import { arabicNumber, dateKey } from "../utils/format.js";
import { IconButton, Modal, Frame } from "../components/shared.js";
import { Rating } from "./review.js";
import { PageJump, Folio } from "../components/folio.js";
import { SurahInfo, SurahList, PageSeek } from "../components/surah.js";
import { Passage, ListeningSettings } from "../components/listening.js";
import { WirdRibbon, WirdProgress } from "../components/wird.js";
import { ih, uh } from "../services/reciters.js";
import { TrainingOptions, Training, wh } from "./recitation.js";
import { ig, VersePanel, Study } from "../components/study.js";
import {
  Brand,
  Navigation,
  Settings,
  VerseSearch,
} from "../components/navigation.js";
import { VoicePicker } from "../components/voices.js";
function Ornament() {
  return jsxRuntime.jsxs(`svg`, {
    className: `orn`,
    viewBox: `0 0 140 30`,
    fill: `none`,
    stroke: `currentColor`,
    "aria-hidden": `true`,
    children: [
      jsxRuntime.jsx(`path`, {
        d: `M1 15H97Q105 15 109 10Q115 2 120 9T133 15Q126 17 120 21T109 20Q105 15 97 15`,
      }),
      jsxRuntime.jsx(`path`, {
        d: `M62 15q16 0 24-5t13 0q4 4 1 5M62 15q16 0 24 5t13 0q4-4 1-5`,
      }),
      jsxRuntime.jsx(`path`, {
        fill: `currentColor`,
        stroke: `none`,
        d: `M97 15c14 0 13-15 19-14-6 5-2 10-12 14 10 4 6 9 12 14-6 1-5-14-19-14Zm13 0 8-4 8 4-8 4Zm21 0 4-4 4 4-4 4Z`,
      }),
      jsxRuntime.jsx(`circle`, {
        cx: `94`,
        cy: `10`,
        r: `1.3`,
        fill: `currentColor`,
      }),
      jsxRuntime.jsx(`circle`, {
        cx: `94`,
        cy: `20`,
        r: `1.3`,
        fill: `currentColor`,
      }),
    ],
  });
}
function SurahTitle({ chapter: chapter }) {
  return jsxRuntime.jsxs(`div`, {
    className: `surahTitle`,
    children: [
      jsxRuntime.jsx(Ornament, {}),
      jsxRuntime.jsxs(`span`, {
        children: [`سُورَةُ `, chapter.name],
      }),
      jsxRuntime.jsx(Ornament, {}),
    ],
  });
}
function PauseTimer({ rest: rest, gap: gap, playing: playing, skip: skip }) {
  let [i, a] = React.useState(() => Math.ceil((rest.remaining * gap) / 1e3));
  return (
    React.useEffect(() => {
      let r = setInterval(
        () =>
          a(
            Math.max(
              0,
              Math.ceil(
                (playing && rest.deadline
                  ? rest.deadline - performance.now()
                  : rest.remaining * gap) / 1e3,
              ),
            ),
          ),
        200,
      );
      return () => clearInterval(r);
    }, [rest, gap, playing]),
    jsxRuntime.jsxs(`button`, {
      className: `restSkip countdown`,
      "aria-label": `تجاوز المهلة`,
      title: `تجاوز المهلة`,
      onClick: skip,
      children: [
        jsxRuntime.jsx(IconHourglass, {
          size: 15,
        }),
        ` `,
        arabicNumber(i),
      ],
    })
  );
}
function Reader({
  q: chapters,
  p: progress,
  update: update,
  mode: mode,
  s: surahNumber,
  from: from,
  to: to,
  startAt: startAt,
  moveToVerse: moveToVerse,
  go: go,
  quiet: quiet,
  onHome: onHome,
  menuProps: menuProps,
  immersive: immersive,
  book: book,
  turn: turn,
  read: read,
  change: change,
  configure: configure,
  focus: focus,
  notify: notify,
  share: share,
}) {
  let isHome = mode === `home`,
    isSession = mode === `session`,
    isBook = mode === `read`,
    [T, ee] = React.useState(
      isSession && progress.current >= from && progress.current <= to
        ? progress.current
        : from,
    ),
    verseIndex = isBook ? startAt : T,
    [hidden, setHidden] = React.useState(!1),
    [revealed, setRevealed] = React.useState([]),
    [playing, setPlaying] = React.useState(!1),
    [settingsOpen, setSettingsOpen] = React.useState(!1),
    [M, ie] = React.useState(!1),
    audioRef = React.useRef(null),
    oe = React.useRef(1),
    se = React.useRef(0),
    [ce, le] = React.useState(Number(storage.getItem(`fontSize`)) || 29),
    {
      speed: ue,
      setSpeed: de,
      gap: fe,
      setGap: pe,
      zoom: N,
      resizePage: P,
      paper: me,
      clock: he,
      heavy: ge,
      two: _e,
      tajweed: F,
      dark: I,
      repeat: ve,
      setRepeat: ye,
      reciter: be,
      setReciter: xe,
    } = menuProps;
  React.useEffect(() => {
    oe.current = 1;
  }, [ve]);
  let { s: L, a: R } = isBook
      ? book.verses[verseIndex]
      : {
          s: surahNumber,
          a: verseIndex,
        },
    z = chapters[L - 1],
    Se = z.verses.length,
    Ce = L + `:` + R,
    we = !!progress.marks[Ce],
    Te = progress.saved.includes(Ce),
    Ee = z.verses[R - 1][1],
    [et, tt] = React.useState(``),
    [nt, rt] = React.useState(null);
  function selectVerse(e, t = !1, n = !1) {
    if (playing || _t.current) {
      n && chooseVerse(e, !0);
      return;
    }
    let r = isBook ? e : book.numbers.get(surahNumber + `:` + e),
      s = !isBook || (e >= from && e <= to);
    t ? s && chooseVerse(e) : (s && chooseVerse(e, !1), rt(r));
  }
  let at = React.useRef(null);
  function cancelHold() {
    (clearTimeout(at.current?.timer), (at.current = null));
  }
  React.useEffect(() => cancelHold, [playing, surahNumber, mode]);
  let [st, ct] = React.useState(!1);
  React.useEffect(() => {
    if (!isBook) return;
    let e = matchMedia(`(min-width: 940px) and (min-aspect-ratio: 6/5)`),
      t = () => ct(e.matches);
    return (
      t(),
      e.addEventListener(`change`, t),
      () => e.removeEventListener(`change`, t)
    );
  }, [isBook]);
  let lt = quiet && st && _e && N === 100,
    ut = Ee % 2 ? Ee + 1 : Ee - 1,
    dt = isBook ? ig(book, Ee) : [],
    ft = dt.find((e) => e.begin <= verseIndex && e.end >= verseIndex),
    [pt, mt] = React.useState(null),
    [ht, gt] = React.useState(null),
    _t = React.useRef(null);
  function vt() {
    _t.current &&
      (clearTimeout(_t.current.timer), (_t.current = null), gt(null));
  }
  React.useEffect(() => {
    let e = audioRef.current;
    ((e.defaultPlaybackRate = ue),
      (e.playbackRate = ue),
      (e.preservesPitch = !0));
  }, [ue]);
  let yt = React.useRef(null);
  yt.current = () => xn(!1);
  function bt() {
    _t.current && (vt(), yt.current());
  }
  React.useEffect(() => {
    if (!ht || !playing) return;
    if (!fe) {
      bt();
      return;
    }
    let e = performance.now(),
      t = ht.remaining * fe;
    return (
      (ht.deadline = e + t),
      (ht.timer = setTimeout(bt, t)),
      () => {
        (clearTimeout(ht.timer),
          (ht.remaining = Math.max(
            0,
            ht.remaining - (performance.now() - e) / fe,
          )));
      }
    );
  }, [ht, playing, fe]);
  let [xt, St] = React.useState(L);
  function showChapter(e) {
    (St(e), tt(`chapterInfo`));
  }
  let wt = () => tt(`surahs`),
    [Tt, Et] = React.useState(null),
    en = isBook && et === `voice`,
    [tn, B] = React.useState({
      completed: 0,
    });
  React.useEffect(() => {
    if (!en) return;
    function e(e) {
      e.key === `Escape` && !document.querySelector(`dialog[open]`) && tt(``);
    }
    return (
      addEventListener(`keydown`, e),
      () => removeEventListener(`keydown`, e)
    );
  }, [en]);
  let nn = () => tt(``),
    [rn, an] = React.useState(null);
  function on(e) {
    (an(e),
      B(
        e
          ? {
              training: e,
              current: verseIndex,
              matched: 0,
            }
          : {
              completed: 0,
            },
      ),
      tt(`voice`));
  }
  function openTraining() {
    (_t.current && stopPlayback(),
      audioRef.current.pause(),
      setPlaying(!1),
      isBook ? tt(`trainingOptions`) : on(null));
  }
  let cn =
      isSession &&
      z.verses
        .slice(from - 1, to)
        .every((e, n) => progress.marks[L + `:` + (from + n)]),
    ln = (e, t = 0) => {
      vt();
      let n = audioRef.current;
      if (!n) return;
      se.current = t;
      let r = isBook
          ? book.verses[e]
          : {
              s: L,
              a: e,
            },
        i = uh(r.s, r.a, book.numbers.get(r.s + `:` + r.a), be);
      if (!i[t]) {
        (setPlaying(!1),
          notify(`تعذّر تشغيل التلاوة، تحقق من اتصالك بالإنترنت`));
        return;
      }
      (ie(!1),
        n.getAttribute(`src`) !== i[t] && (n.src = i[t]),
        (n.defaultPlaybackRate = ue),
        (n.playbackRate = ue));
      let a = ih(be, r.s, r.a);
      (a
        ? (n.currentTime = a.start / 1e3)
        : n.currentTime > 0 && (n.currentTime = 0),
        setPlaying(!0),
        n.play().catch((e) => {
          e.name === `NotAllowedError` &&
            n.getAttribute(`src`) === i[t] &&
            (setPlaying(!1), notify(`اضغط تشغيل للاستماع`));
        }));
    },
    un = React.useRef(be);
  React.useEffect(() => {
    un.current !== be &&
      (vt(),
      (un.current = be),
      (oe.current = 1),
      playing
        ? ln(verseIndex)
        : (audioRef.current.removeAttribute(`src`), audioRef.current.load()));
  }, [be]);
  function chooseVerse(e, t = playing, n = !1) {
    if (
      (vt(),
      (oe.current = 1),
      pt && (e < pt.begin || e > pt.end) && mt(null),
      Tt && (e < Tt.begin || e > Tt.end) && Et(null),
      isBook ? moveToVerse(e) : ee(e),
      n)
    )
      return fn(e);
    (t
      ? ln(e)
      : e !== verseIndex &&
        audioRef.current.hasAttribute(`src`) &&
        (audioRef.current.removeAttribute(`src`), audioRef.current.load()),
      fn(e));
  }
  function fn(e) {
    isSession &&
      (e !== verseIndex && setRevealed([]),
      update({
        current: e,
      }));
  }
  let pn = isBook ? 1 : from,
    mn = isBook ? book.verses.length - 1 : to;
  function stepVerse(e) {
    let t = verseIndex + e;
    t >= pn && t <= mn && chooseVerse(t);
  }
  let gn = ih(be, L, R);
  function _n() {
    let e = audioRef.current;
    gn &&
      playing &&
      !_t.current &&
      e &&
      !e.paused &&
      !e.seeking &&
      e.currentTime * 1e3 >= gn.end &&
      bn(!0);
  }
  React.useEffect(() => {
    if (!gn || !playing || ht) return;
    let e = setInterval(_n, 45);
    return () => clearInterval(e);
  }, [playing, ht, verseIndex, L, be, ve, pt, Tt, ue, fe]);
  let vn = pt?.end ?? Tt?.end ?? mn,
    yn = pt && (!pt.times || pt.cycle < pt.times);
  function bn(e = !1) {
    if (!playing || _t.current) return;
    let t = audioRef.current,
      n = gn ? (gn.end - gn.start) / 1e3 : t.duration || t.currentTime;
    if (
      fe &&
      (oe.current < ve || verseIndex < vn || yn) &&
      Number.isFinite(n) &&
      n > 0
    ) {
      (t.pause(), ie(!1));
      let e = {
        remaining: (n * 1e3) / ue,
      };
      ((_t.current = e), gt(e));
    } else xn(e);
  }
  function xn(e) {
    if (oe.current < ve) (oe.current++, ln(verseIndex, se.current));
    else if (verseIndex < vn) {
      let t = isBook
        ? book.verses[verseIndex + 1]
        : {
            s: L,
          };
      chooseVerse(verseIndex + 1, !0, e && t.s === L);
    } else
      yn
        ? (mt({
            ...pt,
            cycle: pt.cycle + 1,
          }),
          chooseVerse(pt.begin, !0))
        : stopPlayback();
  }
  function stopPlayback() {
    vt();
    let e = audioRef.current;
    (e.pause(),
      e.removeAttribute(`src`),
      e.load(),
      (oe.current = 1),
      setPlaying(!1),
      ie(!1),
      mt(null));
  }
  function Cn(e) {
    (nn(), Et(null), chooseVerse(e.begin, !0), mt(e));
  }
  (React.useEffect(() => {
    let e = audioRef.current;
    return () => {
      (e.pause(), e.removeAttribute(`src`), e.load());
    };
  }, []),
    React.useEffect(() => {
      if (playing && isHome) {
        let e = document.getElementById(`verse-` + verseIndex);
        e &&
          (e.getBoundingClientRect().bottom > innerHeight - 80 ||
            e.getBoundingClientRect().top < 0) &&
          e.scrollIntoView({
            block: `center`,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          });
      }
    }, [verseIndex, playing]));
  function wn() {
    if (_t.current) {
      setPlaying(!playing);
      return;
    }
    let e = audioRef.current;
    if (playing) (e.pause(), setPlaying(!1));
    else if (
      e.getAttribute(`src`) &&
      !e.ended &&
      e.currentTime > 0 &&
      uh(L, R, book.numbers.get(Ce), be).some(
        (t) => new URL(t, location.href).href === e.src,
      )
    ) {
      let t = e.src;
      (e.play().catch((n) => {
        n.name !== `AbortError` && e.src === t && ln(verseIndex);
      }),
        setPlaying(!0));
    } else ln(verseIndex);
  }
  function toggleLearned() {
    let e = {
      ...progress.marks,
    };
    we ? delete e[Ce] : (e[Ce] = dateKey());
    let r = {
      ...progress.levels,
    };
    (we && delete r[Ce],
      update({
        marks: e,
        levels: r,
      }),
      we || notify(`أحسنت، سُجّل حفظ الآية ` + arabicNumber(R)));
  }
  function toggleBookmark() {
    (update({
      saved: Te
        ? progress.saved.filter((e) => e !== Ce)
        : [Ce, ...progress.saved],
    }),
      notify(
        Te
          ? `أُزيلت العلامة المرجعية`
          : `أُضيفت الآية ` + arabicNumber(R) + ` إلى العلامات في المصحف`,
      ));
  }
  let er = isSession ? verseIndex : from,
    tr = isSession ? verseIndex : to,
    nr = (e) =>
      jsxRuntime.jsxs(`div`, {
        className: e ? `verseControls` : `transport row`,
        dir: `ltr`,
        role: `group`,
        "aria-label": `التنقل بين الآيات والتلاوة`,
        children: [
          jsxRuntime.jsx(IconButton, {
            label: `الآية السابقة`,
            disabled: verseIndex <= pn,
            onClick: () => stepVerse(-1),
            children: jsxRuntime.jsx(IconSkipBack, {}),
          }),
          jsxRuntime.jsx(IconButton, {
            cls: e ? `readPlay` : `play`,
            label: playing ? `إيقاف مؤقت` : `تشغيل التلاوة`,
            onClick: wn,
            children: playing
              ? jsxRuntime.jsx(IconPause, {})
              : jsxRuntime.jsx(IconPlay, {}),
          }),
          jsxRuntime.jsx(IconButton, {
            label: `الآية التالية`,
            disabled: verseIndex >= mn,
            onClick: () => stepVerse(1),
            children: jsxRuntime.jsx(IconSkipForward, {}),
          }),
        ],
      }),
    rr = isBook ? Modal : React.Fragment,
    ir = me === `black` || me === `slate` || (me === `auto` && I);
  return jsxRuntime.jsxs(`section`, {
    className:
      `card reader ` +
      mode +
      (isBook
        ? ` ` +
          me +
          (quiet ? ` quiet` : ``) +
          (ge && !F ? ` heavy` : ``) +
          (ir ? ` night` : ``) +
          (en ? ` reciting` : ``)
        : ``),
    children: [
      jsxRuntime.jsx(`audio`, {
        ref: audioRef,
        onTimeUpdate: _n,
        onPlaying: () => ie(!0),
        onWaiting: () => ie(!1),
        onPause: () => ie(!1),
        onSeeking: () => ie(!1),
        onSeeked: (e) =>
          ie(!e.currentTarget.paused && e.currentTarget.readyState >= 3),
        onEnded: () => bn(),
        onError: () => {
          playing &&
            audioRef.current?.getAttribute(`src`) &&
            ln(verseIndex, se.current + 1);
        },
      }),
      isBook &&
        jsxRuntime.jsxs(jsxRuntime.Fragment, {
          children: [
            !quiet &&
              jsxRuntime.jsx(`header`, {
                className: `bookHeader`,
                children: jsxRuntime.jsxs(`div`, {
                  className: `readerBar topRead container`,
                  children: [
                    jsxRuntime.jsx(Brand, {
                      onHome: onHome,
                    }),
                    jsxRuntime.jsx(Navigation, {
                      active: `quran`,
                      onHome: onHome,
                    }),
                    en
                      ? jsxRuntime.jsxs(`button`, {
                          className: `returnReading outline`,
                          onClick: nn,
                          children: [
                            jsxRuntime.jsx(IconArrowRight, {}),
                            `العودة للقراءة`,
                          ],
                        })
                      : jsxRuntime.jsxs(`div`, {
                          className: `row readingTools`,
                          children: [
                            jsxRuntime.jsx(IconButton, {
                              cls: `back`,
                              label: `فهرس المصحف`,
                              onClick: () => go(`quran`),
                              children: jsxRuntime.jsx(IconArrowRight, {}),
                            }),
                            jsxRuntime.jsx(IconButton, {
                              cls: `topMark`,
                              label: Te
                                ? `إزالة العلامة`
                                : `حفظ علامة للآية ` + arabicNumber(R),
                              onClick: toggleBookmark,
                              children: jsxRuntime.jsx(IconBookmark, {
                                fill: Te ? `currentColor` : `none`,
                              }),
                            }),
                            jsxRuntime.jsxs(`button`, {
                              className: `location`,
                              onClick: wt,
                              children: [
                                jsxRuntime.jsxs(`span`, {
                                  "aria-live": `polite`,
                                  "aria-atomic": `true`,
                                  children: [
                                    jsxRuntime.jsx(`span`, {
                                      children: z.name,
                                    }),
                                    ` · `,
                                    arabicNumber(R),
                                  ],
                                }),
                                jsxRuntime.jsx(IconChevronDown, {
                                  size: 15,
                                }),
                              ],
                            }),
                            jsxRuntime.jsx(IconButton, {
                              label: `ملء الشاشة`,
                              onClick: () => immersive(!0),
                              children: jsxRuntime.jsx(IconMaximize2, {}),
                            }),
                            jsxRuntime.jsx(IconButton, {
                              cls: `openMenu`,
                              "aria-haspopup": `dialog`,
                              label: `قائمة المصحف`,
                              onClick: () => tt(`menu`),
                              children: jsxRuntime.jsx(IconMenu, {}),
                            }),
                          ],
                        }),
                  ],
                }),
              }),
            jsxRuntime.jsxs(`div`, {
              className:
                `pageStage` +
                (en ? ` practiceSheet` : ``) +
                (lt ? ` spread` : ``),
              onClickCapture: (e) => {
                quiet &&
                  !e.target.closest(`.glyphs,button`) &&
                  (e.stopPropagation(),
                  immersive(!1),
                  lt && e.target.closest(`[data-neighbor]`) && turn(ut));
              },
              onClick: (e) => {
                en ||
                  quiet ||
                  e.target.closest(`.glyphs,button`) ||
                  immersive(!0);
              },
              children: [
                jsxRuntime.jsx(
                  Folio,
                  {
                    openSurahs: wt,
                    showChapter: showChapter,
                    listening: playing || !!ht,
                    tracking: playing && M && !ht,
                    book: book,
                    q: chapters,
                    p: progress,
                    index: verseIndex,
                    selectVerse: selectVerse,
                    stepVerse: stepVerse,
                    hidden: hidden,
                    revealed: revealed,
                    reveal: setRevealed,
                    turn: turn,
                    zoom: N,
                    tajweed: F,
                    rehearsal: en ? tn : null,
                    practice: Tt,
                    clock: he,
                    spread: lt,
                  },
                  Ee + `-` + F,
                ),
                lt &&
                  jsxRuntime.jsx(
                    Folio,
                    {
                      index: book.pages[ut - 1].start,
                      tajweed: F,
                      neighbor: !0,
                      listening: playing || !!ht,
                      openSurahs: wt,
                      showChapter: showChapter,
                      book: book,
                      q: chapters,
                      p: progress,
                      selectVerse: selectVerse,
                      hidden: hidden,
                      revealed: revealed,
                      reveal: setRevealed,
                      turn: turn,
                      zoom: N,
                      clock: he,
                      spread: lt,
                    },
                    ut + `-` + F,
                  ),
              ],
            }),
            et === `chapterInfo` &&
              jsxRuntime.jsx(SurahInfo, {
                q: chapters,
                book: book,
                close: nn,
                number: xt,
                start: Cn,
                jump: (e) => {
                  (nn(), chooseVerse(e));
                },
              }),
            et === `surahs` &&
              jsxRuntime.jsx(SurahList, {
                q: chapters,
                current: L,
                close: nn,
                jump: (e) => {
                  (nn(), chooseVerse(book.numbers.get(e + `:1`)));
                },
              }),
            et === `passage` &&
              jsxRuntime.jsx(Passage, {
                q: chapters,
                book: book,
                index: verseIndex,
                to: to,
                clip: pt,
                close: nn,
                speed: ue,
                setSpeed: de,
                gap: fe,
                setGap: pe,
                repeat: ve,
                setRepeat: ye,
                start: Cn,
                clear: () => {
                  (mt(null), nn());
                },
              }),
            !quiet &&
              !en &&
              jsxRuntime.jsxs(`div`, {
                className: `bookFooter`,
                children: [
                  jsxRuntime.jsx(PageSeek, {
                    book: book,
                    q: chapters,
                    page: Ee,
                    jump: (e) => chooseVerse(e),
                  }),
                  jsxRuntime.jsxs(`div`, {
                    className: `listenRow`,
                    children: [
                      jsxRuntime.jsx(VoicePicker, {
                        reciter: be,
                        setReciter: xe,
                      }),
                      jsxRuntime.jsxs(`button`, {
                        className: `clipButton`,
                        "aria-label": `إعدادات الاستماع والتكرار`,
                        "aria-pressed": !!pt,
                        onClick: () => tt(`passage`),
                        children: [
                          jsxRuntime.jsx(IconSlidersHorizontal, {
                            size: 16,
                          }),
                          ` `,
                          pt
                            ? `المقطع ` +
                              arabicNumber(pt.cycle) +
                              ` / ` +
                              (pt.times ? arabicNumber(pt.times) : `∞`)
                            : `الاستماع`,
                          ` `,
                          jsxRuntime.jsxs(`bdi`, {
                            dir: `ltr`,
                            children: [ue, `×`],
                          }),
                        ],
                      }),
                      ht &&
                        jsxRuntime.jsx(PauseTimer, {
                          rest: ht,
                          gap: fe,
                          playing: playing,
                          skip: bt,
                        }),
                      playing &&
                        !ht &&
                        jsxRuntime.jsx(`button`, {
                          className: `restSkip`,
                          "aria-label": `إنهاء التلاوة`,
                          onClick: stopPlayback,
                          children: jsxRuntime.jsx(IconSquare, {
                            size: 14,
                            fill: `currentColor`,
                          }),
                        }),
                    ],
                  }),
                  jsxRuntime.jsxs(`div`, {
                    className: `readerBar bottomRead`,
                    children: [
                      jsxRuntime.jsxs(`div`, {
                        className: `pageControls`,
                        role: `group`,
                        "aria-label": `التنقل بين الصفحات`,
                        children: [
                          jsxRuntime.jsx(IconButton, {
                            label: `السابقة`,
                            onClick: () => turn(Ee - 1),
                            disabled: Ee === 1,
                            children: jsxRuntime.jsx(IconChevronRight, {}),
                          }),
                          jsxRuntime.jsx(PageJump, {
                            page: Ee,
                            turn: turn,
                          }),
                          jsxRuntime.jsx(IconButton, {
                            label: `التالية`,
                            onClick: () => turn(Ee + 1),
                            disabled: Ee === 604,
                            children: jsxRuntime.jsx(IconChevronLeft, {}),
                          }),
                        ],
                      }),
                      nr(!0),
                      jsxRuntime.jsxs(`div`, {
                        className: `readerExtras`,
                        children: [
                          jsxRuntime.jsx(IconButton, {
                            cls: `voiceMic`,
                            label: `التسميع التفاعلي`,
                            onClick: openTraining,
                            children: jsxRuntime.jsx(IconMic, {}),
                          }),
                          jsxRuntime.jsx(IconButton, {
                            label: `البحث في المصحف`,
                            onClick: () => tt(`search`),
                            children: jsxRuntime.jsx(IconSearch, {}),
                          }),
                          jsxRuntime.jsxs(`button`, {
                            className: `studyTools`,
                            "aria-label": `أدوات الحفظ`,
                            onClick: () => tt(`tools`),
                            children: [
                              jsxRuntime.jsx(IconBookOpenText, {}),
                              jsxRuntime.jsx(`span`, {
                                children: `الحفظ`,
                              }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            et === `menu` &&
              jsxRuntime.jsx(Settings, {
                ...menuProps,
                close: nn,
                s: L,
                a: R,
                chapter: z.name,
                audioUrl: uh(L, R, verseIndex, be)[0],
              }),
            et === `search` &&
              jsxRuntime.jsx(VerseSearch, {
                book: book,
                q: chapters,
                read: read,
                close: nn,
              }),
          ],
        }),
      (!isBook || et === `tools`) &&
        jsxRuntime.jsx(rr, {
          ...(isBook
            ? {
                title: `التلاوة والحفظ`,
                close: nn,
                cls: `toolDialog`,
              }
            : {}),
          children: jsxRuntime.jsxs(`div`, {
            className: isBook ? `readerPanel` : `passThrough`,
            children: [
              jsxRuntime.jsxs(`div`, {
                className: `readerHead row between`,
                children: [
                  jsxRuntime.jsxs(`div`, {
                    className: `row`,
                    children: [
                      jsxRuntime.jsxs(`h2`, {
                        children: [
                          jsxRuntime.jsx(IconBookOpen, {}),
                          isHome
                            ? `وِرد اليوم`
                            : isSession
                              ? `جلسة الحفظ`
                              : `التلاوة والحفظ`,
                        ],
                      }),
                      jsxRuntime.jsxs(`button`, {
                        className: `chip`,
                        onClick: () => configure(L, R),
                        children: [
                          isHome
                            ? from === to
                              ? `الآية ` + arabicNumber(from)
                              : `الآيات ` +
                                arabicNumber(from) +
                                ` – ` +
                                arabicNumber(to)
                            : isSession
                              ? `الآية ` +
                                arabicNumber(R) +
                                ` من ` +
                                arabicNumber(Se)
                              : `سورة ` +
                                z.name +
                                ` · الآية ` +
                                arabicNumber(R),
                          jsxRuntime.jsx(IconChevronDown, {
                            size: 16,
                          }),
                        ],
                      }),
                    ],
                  }),
                  jsxRuntime.jsxs(`div`, {
                    className: `row tools`,
                    children: [
                      jsxRuntime.jsxs(`button`, {
                        className: `visibility`,
                        "aria-label": hidden ? `إظهار الآيات` : `إخفاء الآيات`,
                        onClick: () => {
                          (Et(null), setHidden(!hidden), nn(), setRevealed([]));
                        },
                        children: [
                          hidden
                            ? jsxRuntime.jsx(IconEye, {})
                            : jsxRuntime.jsx(IconEyeOff, {}),
                          jsxRuntime.jsxs(`span`, {
                            children: [
                              hidden ? `إظهار` : `إخفاء`,
                              ` `,
                              isSession ? `الآية` : `الآيات`,
                            ],
                          }),
                        ],
                      }),
                      jsxRuntime.jsx(`span`, {
                        className: `vline`,
                      }),
                      isHome
                        ? jsxRuntime.jsx(IconButton, {
                            label: `فتح جلسة الحفظ`,
                            onClick: () => focus(verseIndex),
                            children: jsxRuntime.jsx(IconMaximize2, {}),
                          })
                        : jsxRuntime.jsx(IconButton, {
                            label: `إعدادات العرض`,
                            onClick: () => setSettingsOpen(!0),
                            children: jsxRuntime.jsx(IconSettings2, {}),
                          }),
                    ],
                  }),
                ],
              }),
              !isBook &&
                jsxRuntime.jsxs(`div`, {
                  className: `paper`,
                  children: [
                    isHome
                      ? jsxRuntime.jsx(WirdRibbon, {
                          chapter: z,
                          configure: () => configure(L, R),
                        })
                      : jsxRuntime.jsx(SurahTitle, {
                          chapter: z,
                        }),
                    er === 1 &&
                      z.intro &&
                      jsxRuntime.jsx(`div`, {
                        className: `basmala`,
                        children: z.intro,
                      }),
                    jsxRuntime.jsx(`div`, {
                      className: `script`,
                      style: {
                        "--font": (isSession ? ce + 7 : ce) + `px`,
                      },
                      children: z.verses.slice(er - 1, tr).map(([e], n) => {
                        let r = n + er,
                          i = hidden && !revealed.includes(r),
                          a = playing && M && verseIndex === r;
                        return jsxRuntime.jsxs(
                          React.Fragment,
                          {
                            children: [
                              jsxRuntime.jsxs(`span`, {
                                id: `verse-` + r,
                                role: `button`,
                                tabIndex: 0,
                                style: playing
                                  ? {
                                      userSelect: `none`,
                                      WebkitTouchCallout: `none`,
                                    }
                                  : void 0,
                                onPointerDown: (e) =>
                                  (function (e, t) {
                                    (cancelHold(),
                                      playing &&
                                        e.isPrimary &&
                                        e.button === 0 &&
                                        (at.current = {
                                          x: e.clientX,
                                          y: e.clientY,
                                          timer: setTimeout(
                                            () => selectVerse(t, !1, !0),
                                            550,
                                          ),
                                        }));
                                  })(e, r),
                                onPointerUp: cancelHold,
                                onPointerLeave: cancelHold,
                                onPointerCancel: cancelHold,
                                onContextMenu: (e) => {
                                  playing && e.preventDefault();
                                },
                                onPointerMove: (e) => {
                                  let t = at.current;
                                  t &&
                                    Math.hypot(
                                      t.x - e.clientX,
                                      t.y - e.clientY,
                                    ) > 10 &&
                                    cancelHold();
                                },
                                "aria-label": playing
                                  ? `اضغط مطوّلًا للاستماع من الآية ` +
                                    arabicNumber(r)
                                  : i
                                    ? `كشف الآية ` + arabicNumber(r)
                                    : `تفسير الآية ` +
                                      arabicNumber(r) +
                                      ` ` +
                                      e,
                                onKeyDown: (e) => {
                                  (e.key === `Enter` || e.key === ` `) &&
                                    (e.preventDefault(),
                                    playing
                                      ? selectVerse(r, !1, !0)
                                      : e.target.click());
                                },
                                onClick: () => {
                                  playing ||
                                    _t.current ||
                                    (i && setRevealed([...revealed, r]),
                                    selectVerse(r, i));
                                },
                                className:
                                  `verse ` +
                                  (a ? `active ` : ``) +
                                  (progress.marks[L + `:` + r]
                                    ? `marked `
                                    : ``) +
                                  (i ? `concealed` : ``),
                                children: [
                                  i
                                    ? jsxRuntime.jsx(`span`, {
                                        className: `uncover`,
                                        children: `كشف الآية`,
                                      })
                                    : e,
                                  jsxRuntime.jsxs(`span`, {
                                    className: `nowrap`,
                                    children: [
                                      `\xA0`,
                                      jsxRuntime.jsx(Frame, {
                                        n: r,
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              ` `,
                            ],
                          },
                          r,
                        );
                      }),
                    }),
                    isHome &&
                      jsxRuntime.jsxs(`div`, {
                        className: `wirdTail`,
                        "aria-hidden": `true`,
                        children: [
                          jsxRuntime.jsx(Ornament, {}),
                          jsxRuntime.jsx(`img`, {
                            src: mediaFile(`/medallion.svg`),
                            alt: ``,
                          }),
                          jsxRuntime.jsx(Ornament, {}),
                        ],
                      }),
                    !isHome &&
                      jsxRuntime.jsxs(`small`, {
                        children: [
                          `الجزء `,
                          arabicNumber(z.verses[verseIndex - 1][2]),
                          `　 •　 الصفحة `,
                          arabicNumber(Ee),
                        ],
                      }),
                  ],
                }),
              isHome &&
                jsxRuntime.jsx(WirdProgress, {
                  s: L,
                  from: from,
                  to: to,
                  index: verseIndex,
                  choose: chooseVerse,
                  marks: progress.marks,
                }),
              jsxRuntime.jsxs(`div`, {
                className: `player row between`,
                children: [
                  jsxRuntime.jsx(VoicePicker, {
                    reciter: be,
                    setReciter: xe,
                  }),
                  nr(!1),
                  jsxRuntime.jsxs(`div`, {
                    className: `row playerTools`,
                    children: [
                      jsxRuntime.jsxs(`button`, {
                        className: `repeat`,
                        title: `إعدادات الاستماع وتكرار الآية`, "aria-label": `إعدادات الاستماع وتكرار الآية`,
                        onClick: () => setSettingsOpen(!0),
                        children: [
                          jsxRuntime.jsx(IconRepeat2, {}),
                          ` `,
                          jsxRuntime.jsxs(`span`, {
                            children: [arabicNumber(ve), `×`],
                          }),
                        ],
                      }),
                      jsxRuntime.jsx(IconButton, {
                        cls: Te ? `on` : ``,
                        label: Te
                          ? `إزالة العلامة`
                          : `حفظ علامة للآية ` + arabicNumber(R),
                        onClick: toggleBookmark,
                        children: jsxRuntime.jsx(IconBookmark, {
                          fill: Te ? `currentColor` : `none`,
                        }),
                      }),
                    ],
                  }),
                ],
              }),
              ht &&
                jsxRuntime.jsx(PauseTimer, {
                  rest: ht,
                  gap: fe,
                  playing: playing,
                  skip: bt,
                }),
              jsxRuntime.jsxs(`button`, {
                className: `voiceEntry`,
                onClick: openTraining,
                "aria-label": `التسميع التفاعلي`,
                children: [
                  jsxRuntime.jsx(IconMic, {}),
                  `التسميع التفاعلي`,
                  jsxRuntime.jsxs(`small`, {
                    children: [`الآية `, arabicNumber(R)],
                  }),
                  jsxRuntime.jsx(IconChevronLeft, {}),
                ],
              }),
              isBook &&
                jsxRuntime.jsx(Study, {
                  book: book,
                  q: chapters,
                  index: verseIndex,
                  groups: dt,
                  current: ft,
                  practice: Tt,
                  togglePractice: function () {
                    (mt(null),
                      Tt || nn(),
                      setHidden(!1),
                      setRevealed([]),
                      Tt ||
                        (chooseVerse(ft.begin, !1),
                        playing && (audioRef.current.pause(), setPlaying(!1)),
                        requestAnimationFrame(() =>
                          document
                            .getElementById(`ayah-` + ft.begin)
                            ?.scrollIntoView({
                              block: `center`,
                            }),
                        )),
                      Et(Tt ? null : ft));
                  },
                  choose: chooseVerse,
                  read: read,
                  hidden: hidden,
                }),
              we &&
                jsxRuntime.jsx(Rating, {
                  id: Ce,
                  p: progress,
                  update: update,
                }),
              jsxRuntime.jsxs(`div`, {
                className: `readerActions row between`,
                children: [
                  isHome
                    ? jsxRuntime.jsxs(`button`, {
                        className: `link`,
                        onClick: () => read(L, R),
                        children: [
                          `مصحف المدينة `,
                          jsxRuntime.jsx(IconArrowLeft, {}),
                        ],
                      })
                    : jsxRuntime.jsxs(`button`, {
                        className: `outline`,
                        onClick: toggleLearned,
                        children: [
                          jsxRuntime.jsx(IconCheck, {}),
                          we
                            ? `إلغاء حفظ الآية`
                            : `حفظت الآية ` + arabicNumber(R),
                        ],
                      }),
                  isHome
                    ? jsxRuntime.jsxs(`button`, {
                        className: `outline ` + (we ? `on` : ``),
                        onClick: toggleLearned,
                        children: [
                          jsxRuntime.jsx(IconCheck, {}),
                          we
                            ? `إلغاء حفظ الآية`
                            : `حفظت الآية ` + arabicNumber(R),
                        ],
                      })
                    : isSession && cn
                      ? jsxRuntime.jsxs(`button`, {
                          className: `primary`,
                          onClick: share,
                          children: [
                            `شارك إنجازك `,
                            jsxRuntime.jsx(IconShare2, {}),
                          ],
                        })
                      : isSession
                        ? jsxRuntime.jsxs(`button`, {
                            className: `primary`,
                            onClick: () =>
                              verseIndex < to
                                ? chooseVerse(verseIndex + 1)
                                : change(1),
                            disabled:
                              verseIndex === to && to === Se && L === 114,
                            children: [
                              `التالي `,
                              jsxRuntime.jsx(IconChevronLeft, {}),
                            ],
                          })
                        : jsxRuntime.jsxs(`button`, {
                            className: `primary`,
                            onClick: () => focus(verseIndex),
                            children: [
                              `احفظ من هنا `,
                              jsxRuntime.jsx(IconBookOpen, {}),
                            ],
                          }),
                ],
              }),
              isSession &&
                jsxRuntime.jsxs(`button`, {
                  className: `toMushaf link`,
                  onClick: () => read(L, R),
                  children: [
                    `عرض في مصحف المدينة `,
                    jsxRuntime.jsx(IconBookOpen, {}),
                  ],
                }),
            ],
          }),
        }),
      isSession &&
        cn &&
        jsxRuntime.jsxs(`div`, {
          className: `row between pagination`,
          children: [
            jsxRuntime.jsxs(`button`, {
              className: `link`,
              disabled: L === 1 && from === 1,
              onClick: () => change(-1),
              children: [jsxRuntime.jsx(IconChevronRight, {}), `السابق`],
            }),
            jsxRuntime.jsxs(`button`, {
              className: `link`,
              disabled: L === 114 && to === Se,
              onClick: () => change(1),
              children: [`التالي`, jsxRuntime.jsx(IconChevronLeft, {})],
            }),
          ],
        }),
      et === `trainingOptions` &&
        jsxRuntime.jsx(TrainingOptions, {
          close: nn,
          reciter: be,
          initial: rn,
          location: z.name + ` · الآية ` + arabicNumber(R),
          begin: on,
        }),
      en &&
        rn &&
        jsxRuntime.jsx(Training, {
          mode: rn,
          book: book,
          q: chapters,
          index: verseIndex,
          page: Ee,
          reciter: be,
          close: nn,
          onProgress: B,
          options: openTraining,
          record: () => on(null),
        }),
      et === `voice` &&
        !rn &&
        jsxRuntime.jsx(wh, {
          tajweed: F,
          onRehearsal: isBook ? B : void 0,
          close: nn,
          id: Ce,
          a: R,
          index: verseIndex,
          firstVerse: pn,
          lastVerse: mn,
          stepVerse: stepVerse,
          book: book,
          q: chapters,
          page: Ee,
          chapter: z.name,
          text: z.verses[R - 1][0],
        }),
      nt &&
        jsxRuntime.jsx(VersePanel, {
          p: progress,
          update: update,
          listen: (e) => {
            let t = book.verses[e];
            isBook
              ? chooseVerse(e, !0)
              : t.s === surahNumber && t.a >= from && t.a <= to
                ? chooseVerse(t.a, !0)
                : read(t.s, t.a);
          },
          print: isBook,
          book: book,
          q: chapters,
          start: nt,
          close: () => rt(null),
          read: read,
        }),
      settingsOpen &&
        jsxRuntime.jsx(Modal, {
          title: `إعدادات الجلسة`,
          close: () => setSettingsOpen(!1),
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              jsxRuntime.jsx(ListeningSettings, {
                speed: ue, setSpeed: de, gap: fe, setGap: pe
              }),
              jsxRuntime.jsxs(`label`, {
                children: [
                  `تكرار كل آية`,
                  jsxRuntime.jsx(`select`, {
                    value: ve,
                    onChange: (e) => {
                      ((oe.current = 1), ye(+e.target.value));
                    },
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
              isBook
                ? jsxRuntime.jsxs(`label`, {
                    children: [
                      `تكبير الصفحة · `,
                      arabicNumber(N),
                      `٪`,
                      jsxRuntime.jsx(`input`, {
                        type: `range`,
                        min: `100`,
                        max: `180`,
                        step: `10`,
                        value: N,
                        onChange: (e) => {
                          P(+e.target.value);
                        },
                      }),
                    ],
                  })
                : jsxRuntime.jsxs(`label`, {
                    children: [
                      `حجم الخط`,
                      ` `,
                      jsxRuntime.jsx(`input`, {
                        type: `range`,
                        min: `23`,
                        max: `42`,
                        value: ce,
                        onChange: (e) => {
                          (le(+e.target.value),
                            storage.setItem(`fontSize`, e.target.value));
                        },
                      }),
                    ],
                  }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                onClick: () => setSettingsOpen(!1),
                children: `تم`,
              }),
            ],
          }),
        }),
    ],
  });
}
export { Reader };

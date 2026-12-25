import { useReveals } from "./utils/reveal.js";
import { unpackData } from "./utils/assets.js";
import {
  storage,
  passwordRecovery,
  authError,
  request,
  initialAccount,
} from "./services/account.js";
import {
  React,
  IconArrowRight,
  IconBell,
  IconBookOpenCheck,
  IconChevronDown,
  IconChevronLeft,
  IconLogOut,
  IconMenu,
  IconMoon,
  IconSun,
  IconTrophy,
  IconUserRound,
  IconUsers,
  dd,
  jsxRuntime,
} from "./vendor/icons.js";
import { arabicNumber, defaultProgress } from "./utils/format.js";
import {
  errorMessage,
  IconButton,
  Modal,
  Avatar,
} from "./components/shared.js";
import { Content } from "./pages/content.js";
import { Community } from "./pages/community.js";
import { AccountForm, UserEmail } from "./components/account.js";
import { Hero, Goal, PlanEditor, Plan } from "./pages/home.js";
import { Library } from "./pages/library.js";
import { uh } from "./services/reciters.js";
import {
  Brand,
  Navigation,
  useReaderPreferences,
  Settings,
} from "./components/navigation.js";
import { Reader } from "./pages/reader.js";
var t_ = [`auto`, `white`, `cream`, `slate`, `black`];
function n_(e, t) {
  try {
    let n = JSON.parse(storage.getItem(e));
    return t_.includes(n) ? n : t;
  } catch {
    return t;
  }
}
function r_(e) {
  return e === `black` || e === `slate`;
}
function useTheme() {
  let [e, t] = React.useState(() => {
      let e = n_(`mushaf-paper`, `auto`);
      return {
        paper: e,
        dark: e === `auto` ? storage.getItem(`dark`) === `true` : r_(e),
      };
    }),
    { paper: n, dark: r } = e;
  return (
    React.useLayoutEffect(() => {
      let e = document.documentElement;
      (e.classList.toggle(`dark`, r),
        (e.dataset.theme = n),
        storage.setItem(`dark`, String(r)),
        storage.setItem(`mushaf-paper`, JSON.stringify(n)),
        storage.setItem(r ? `palette-night` : `palette-day`, JSON.stringify(n)),
        document
          .querySelector(`meta[name=theme-color]`)
          ?.setAttribute(
            `content`,
            getComputedStyle(e).getPropertyValue(`--bg`).trim(),
          ));
    }, [r, n]),
    {
      paper: n,
      dark: r,
      setPaper: function (e) {
        t({
          paper: e,
          dark: e === `auto` ? r : r_(e),
        });
      },
      darkSet: function (e) {
        let n = n_(e ? `palette-night` : `palette-day`, `auto`);
        t({
          paper: n,
          dark: e,
        });
      },
    }
  );
}
function Shortcuts({ p: progress, go: go }) {
  let n = Object.keys(progress.marks).filter(
      (t) => progress.levels?.[t] === 0,
    ).length,
    r = [
      [
        `community/challenges`,
        `تحدّي اليوم`,
        `٥ أسئلة لاختبار حفظك`,
        IconTrophy,
        `sun`,
      ],
      [
        `plan`,
        `مراجعة الحفظ`,
        n
          ? `لديك ` + arabicNumber(n) + ` من الآيات المتفلّتة`
          : `قيّم إتقانك وسمّع لنفسك`,
        IconBookOpenCheck,
        `mint`,
      ],
      [`community/groups`, `مجموعاتي`, `احفظ مع أصدقائك`, IconUsers, `blue`],
    ];
  return jsxRuntime.jsx(`div`, {
    className: `shortcuts`,
    children: r.map(([e, n, r, i, a]) =>
      jsxRuntime.jsxs(
        `button`,
        {
          className: `quick ` + a,
          onClick: () => go(e),
          children: [
            jsxRuntime.jsxs(`span`, {
              className: `quickArt`,
              children: [
                jsxRuntime.jsx(i, {}),
                jsxRuntime.jsx(`i`, {}),
                jsxRuntime.jsx(`i`, {}),
              ],
            }),
            jsxRuntime.jsxs(`span`, {
              className: `quickLabel`,
              children: [
                jsxRuntime.jsx(`b`, {
                  children: n,
                }),
                jsxRuntime.jsx(`small`, {
                  children: r,
                }),
              ],
            }),
            jsxRuntime.jsx(IconChevronLeft, {
              size: 18,
            }),
          ],
        },
        e,
      ),
    ),
  });
}
var currentRoute = () => {
    let e = location.hash.slice(1) || `home`;
    if (!e.startsWith(`easy/`)) return e;
    let t = `read/` + e.slice(5);
    return (history.replaceState(history.state, ``, `#` + t), t);
  },
  guestProgress = () => storage.read(`guest`, defaultProgress),
  c_ = Promise.resolve();
function App({ q: chapters, account: account, book: book }) {
  let [r, i] = React.useState(currentRoute()),
    [a, o, s, c, l] = r.split(`/`),
    u = useTheme(),
    { dark: d, darkSet: f } = u,
    [p, m] = React.useState(account),
    [h, g] = React.useState(
      account ? account.progress || defaultProgress : guestProgress(),
    ),
    [_, v] = React.useState({
      posts: [],
      notices: [],
    }),
    [y, b] = React.useState(+storage.getItem(`seen` + p?.id) || 0),
    [x, S] = React.useState(authError ? `auth` : ``),
    [C, w] = React.useState(``),
    [T, ee] = React.useState(``),
    E = React.useRef(),
    D = React.useRef(h),
    O = React.useRef(0);
  useReveals(r);
  React.useEffect(() => {
    let e = !0;
    return (
      initialAccount.then((t) => {
        e &&
          (t &&
            (m(t),
            (D.current = t.progress || defaultProgress),
            g(D.current),
            b(+storage.getItem(`seen` + t.id) || 0)),
          passwordRecovery || authError) &&
          S(`auth`);
      }),
      () => {
        e = !1;
      }
    );
  }, []);
  function k(e) {
    (w(e),
      clearTimeout(E.current),
      (E.current = setTimeout(() => w(``), 3500)));
  }
  function A(e) {
    let t = {
      ...D.current,
      ...e,
    };
    (g(t),
      (D.current = t),
      p
        ? (c_ = c_
            .then(() =>
              request(`progress`, {
                uid: p.id,
                progress: t,
              }),
            )
            .catch(() => k(`تعذّر حفظ التقدّم على الخادم، تحقق من اتصالك`)))
        : storage.setItem(`guest`, JSON.stringify(t)));
  }
  function j(e) {
    (S(``), e === r ? window.scrollTo(0, 0) : (location.hash = e));
  }
  function ne(e) {
    e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey ||
      (e.preventDefault(), j(`home`));
  }
  let [re, M] = React.useState(0),
    ie = a === `read`;
  function ae(e, t = 1) {
    let n = `read/` + e + `/` + t;
    (n === r && M((e) => e + 1), j(n));
  }
  function oe(t) {
    let n = chapters[h.s - 1],
      r = Math.min(n.verses.length, h.a + h.goal - 1),
      i =
        n.verses.findIndex(
          (e, t) => t + 1 >= h.a && t < r && !h.marks[h.s + `:` + (t + 1)],
        ) + 1,
      a = h.current && !h.marks[h.s + `:` + h.current] ? h.current : i;
    (A({
      current: t || a || h.a,
    }),
      j(`session`));
  }
  function se(e) {
    (ee(``), j(`community` + (e ? `/` + e : ``)));
  }
  function ce() {
    (ee(
      `الحمد لله، أتممت حفظ ` +
        arabicNumber(Object.keys(h.marks).length) +
        ` آية من القرآن الكريم. أسأل الله لنا ولكم الثبات 🌿`,
    ),
      j(`community`));
  }
  async function le() {
    let e = ++O.current;
    try {
      let t = await request(`feed`);
      e === O.current && v(t);
    } catch {
      e === O.current &&
        v((e) => ({
          ...e,
          error: !0,
        }));
    }
  }
  (React.useEffect(() => {
    let e = () => {
      (currentRoute().endsWith(`/full`) && _e(!0),
        currentRoute().startsWith(`read/`) && M((e) => e + 1),
        i(currentRoute()),
        S(``),
        window.scrollTo(0, 0));
    };
    (window.addEventListener(`hashchange`, e), le());
    let t = setInterval(() => {
      !document.hidden &&
        (p || [`home`, `community`].includes(currentRoute().split(`/`)[0])) &&
        le();
    }, 1e4);
    return () => {
      (window.removeEventListener(`hashchange`, e), clearInterval(t));
    };
  }, [p?.id]),
    React.useEffect(() => {
      a === `community` &&
        o &&
        document.getElementById(`p` + o)?.scrollIntoView({
          block: `start`,
        });
    }, [r, _.posts.length]));
  let ue = React.useRef(null);
  function de(e) {
    (m(e),
      g((D.current = e ? e.progress || defaultProgress : guestProgress())),
      b(+storage.getItem(`seen` + e?.id) || 0),
      S(``));
    let t = ue.current;
    ((ue.current = null),
      t && e
        ? request(`heart`, t)
            .then(le)
            .catch((e) => k(errorMessage(e)))
        : le(),
      k(e ? `مرحبًا بك في رِفقة` : `سجّلت الخروج`));
  }
  let fe = {
      user: p,
      send: async function (e, t) {
        if (!p) return ((ue.current = e === `heart` ? t : null), S(`auth`), !1);
        try {
          return (
            await request(e, t),
            await le(),
            e === `post` && (ee(``), k(`تم النشر`)),
            !0
          );
        } catch (n) {
          return (
            n.status === 401
              ? ((ue.current = e === `heart` ? t : null), S(`login`))
              : k(errorMessage(n)),
            !1
          );
        }
      },
      open: se,
      feed: _,
      refresh: le,
      draft: T,
      selected: +o,
    },
    [pe, N] = React.useState(null),
    P = (e, t) => {
      (ie &&
        N({
          s: e,
          a: t,
        }),
        S(`settings`));
    },
    me = ie ? book.numbers.get(o + `:` + s) : null,
    he = !!me,
    [ge, _e] = React.useState(() => he && r.endsWith(`/full`));
  function F(e) {
    (_e(e),
      e
        ? document.documentElement.requestFullscreen?.().catch(() => {})
        : document.fullscreenElement &&
          document.exitFullscreen().catch(() => {}));
  }
  React.useEffect(() => {
    if (!he) {
      ge && F(!1);
      return;
    }
    let e = (e) => {
        e.key === `Escape` &&
          ge &&
          !document.querySelector(`dialog[open]`) &&
          F(!1);
      },
      t = () => {
        document.fullscreenElement || _e(!1);
      };
    return (
      document.addEventListener(`fullscreenchange`, t),
      document.addEventListener(`keydown`, e),
      () => {
        (document.removeEventListener(`fullscreenchange`, t),
          document.removeEventListener(`keydown`, e));
      }
    );
  }, [he, ge]);
  let I = he ? +o : h.s,
    ve = chapters[I - 1],
    ye = he ? book.verses[me].page : null,
    be = he ? book.pages[ye - 1].start : h.a,
    xe = he
      ? book.pages[ye - 1].end
      : Math.min(ve.verses.length, be + h.goal - 1),
    L = p?.id || `guest`,
    R = `readingPage` + L;
  React.useEffect(() => {
    ye && storage.setItem(R, ye);
  }, [ye, R]);
  function z(e) {
    let t = book.pages[e - 1];
    if (t) {
      let e = book.verses[t.start];
      ae(e.s, e.a);
    }
  }
  let Se = he ? `quran` : a === `session` ? `plan` : a,
    Ce = useReaderPreferences(),
    we = {
      ...Ce,
      active: Se,
      ...u,
      go: j,
      read: ae,
    },
    Te = jsxRuntime.jsx(
      Reader,
      {
        q: chapters,
        p: h,
        update: A,
        mode: he ? `read` : a,
        s: I,
        from: be,
        to: xe,
        startAt: me,
        moveToVerse: function (e) {
          let { s: t, a: o } = book.verses[e],
            s = a + `/` + t + `/` + o + (ge ? `/full` : ``);
          s !== r &&
            currentRoute() === r &&
            (history.replaceState(history.state, ``, `#` + s), i(s));
        },
        go: j,
        quiet: ge,
        onHome: ne,
        menuProps: we,
        immersive: F,
        book: book,
        turn: z,
        read: ae,
        change: function (t) {
          let n = t === 1 ? xe + 1 : be - 1,
            r = I;
          (n > ve.verses.length
            ? (r++, (n = 1))
            : n === 0 && (r--, (n = chapters[r - 1]?.verses.length)),
            chapters[r - 1] &&
              (t === -1 && (n = Math.max(1, n - h.goal + 1)),
              A({
                s: r,
                a: n,
                current: n,
              }),
              window.scrollTo(0, 0)));
        },
        focus: function (e) {
          if (he) {
            let { s: t, a: r } = book.verses[e];
            (A({
              s: t,
              a: r,
              current: r,
            }),
              j(`session`));
          } else oe(e);
        },
        configure: P,
        notify: k,
        share: ce,
      },
      he ? a + `-` + re : [a, I, be, xe].join(`-`),
    ),
    Ee = () => {
      ((ue.current = null), S(``));
    };
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      !he &&
        jsxRuntime.jsx(`header`, {
          children: jsxRuntime.jsxs(`div`, {
            className: `container topbar row between`,
            children: [
              jsxRuntime.jsx(Brand, {
                onHome: ne,
              }),
              jsxRuntime.jsx(Navigation, {
                active: Se,
                onHome: ne,
              }),
              jsxRuntime.jsxs(`div`, {
                className: `row userTools`,
                children: [
                  jsxRuntime.jsx(IconButton, {
                    label: d ? `الوضع النهاري` : `الوضع الليلي`,
                    onClick: () => f(!d),
                    children: d
                      ? jsxRuntime.jsx(IconSun, {})
                      : jsxRuntime.jsx(IconMoon, {}),
                  }),
                  jsxRuntime.jsxs(IconButton, {
                    label: `الإشعارات`,
                    onClick: () => {
                      S(`notifications`);
                      let e = Date.now();
                      (b(e), storage.setItem(`seen` + p?.id, e));
                    },
                    children: [
                      jsxRuntime.jsx(IconBell, {}),
                      _.notices.some((e) => e.created > y) &&
                        jsxRuntime.jsx(`i`, {}),
                    ],
                  }),
                  jsxRuntime.jsx(`span`, {
                    className: `vline`,
                  }),
                  jsxRuntime.jsxs(`button`, {
                    className: `account`,
                    "aria-label": `حسابي`,
                    onClick: () => S(p ? `account` : `auth`),
                    children: [
                      p
                        ? jsxRuntime.jsx(Avatar, {
                            user: p,
                          })
                        : jsxRuntime.jsx(`span`, {
                            className: `profilePic`,
                          }),
                      jsxRuntime.jsx(IconChevronDown, {
                        size: 16,
                      }),
                    ],
                  }),
                  jsxRuntime.jsx(IconButton, {
                    cls: `openMenu`,
                    label: `القائمة الجانبية`,
                    "aria-haspopup": `dialog`,
                    "aria-expanded": x === `menu`,
                    onClick: () => S(`menu`),
                    children: jsxRuntime.jsx(IconMenu, {}),
                  }),
                ],
              }),
            ],
          }),
        }),
      jsxRuntime.jsxs(`main`, {
        className: he ? `readerRoot` : `container`,
        children: [
          !he &&
            !p &&
            storage.temporary &&
            jsxRuntime.jsx(`div`, {
              className: `storageNote`,
              role: `status`,
              children: `التخزين محجوب في هذا المتصفح. سجّل الدخول لحفظ تقدّمك بعد إغلاق الصفحة.`,
            }),
          a === `home`
            ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
                children: [
                  jsxRuntime.jsx(Hero, {
                    name: p?.name,
                    begin: () => oe(),
                    p: h,
                    q: chapters,
                  }),
                  jsxRuntime.jsx(Shortcuts, {
                    p: h,
                    go: j,
                  }),
                  jsxRuntime.jsxs(`div`, {
                    className: `columns`,
                    children: [
                      jsxRuntime.jsx(`div`, {
                        children: Te,
                      }),
                      jsxRuntime.jsxs(`aside`, {
                        className: `stack`,
                        children: [
                          jsxRuntime.jsx(Goal, {
                            p: h,
                            configure: P,
                          }),
                          jsxRuntime.jsx(Community, {
                            mini: !0,
                            ...fe,
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              })
            : a === `content`
              ? jsxRuntime.jsx(
                  Content,
                  {
                    go: j,
                    p: h,
                    update: A,
                    notify: k,
                  },
                  p?.id,
                )
              : a === `community`
                ? jsxRuntime.jsx(
                    Community,
                    {
                      ...fe,
                      q: chapters,
                      read: ae,
                      go: j,
                      notify: k,
                      auth: () => S(p ? `login` : `auth`),
                      tab: o,
                      roomTab: c,
                      pickGroup: o === `groups` && s === `invite`,
                      duelId: c === `duel` ? Number(l) : 0,
                      group: o === `group` ? Number(s) : 0,
                    },
                    r,
                  )
                : a === `plan`
                  ? jsxRuntime.jsx(Plan, {
                      p: h,
                      q: chapters,
                      configure: P,
                      read: ae,
                      share: ce,
                      update: A,
                      begin: () => oe(),
                    })
                  : he || a === `session`
                    ? jsxRuntime.jsxs(`div`, {
                        className: he ? `reading printView` : `reading`,
                        children: [
                          !he &&
                            jsxRuntime.jsxs(`button`, {
                              className: `link back`,
                              onClick: () => j(`home`),
                              children: [
                                jsxRuntime.jsx(IconArrowRight, {}),
                                ` العودة للرئيسية`,
                              ],
                            }),
                          Te,
                        ],
                      })
                    : jsxRuntime.jsx(Library, {
                        p: h,
                        q: chapters,
                        read: ae,
                        turn: z,
                        preferences: Ce,
                        page:
                          Number(
                            storage.getItem(R) ||
                              storage.getItem(`studyPage` + L),
                          ) || 1,
                      }),
          !he &&
            jsxRuntime.jsx(`footer`, {
              children: jsxRuntime.jsx(`button`, {
                className: `link`,
                onClick: () => S(`about`),
                children: `عن رِفقة ومصادر المصحف`,
              }),
            }),
        ],
      }),
      x === `menu` &&
        jsxRuntime.jsx(Settings, {
          ...we,
          site: !0,
          close: Ee,
          s: h.s,
          a: h.current || h.a,
          chapter: chapters[h.s - 1].name,
          audioUrl: uh(h.s, h.current || h.a, 0, Ce.reciter)[0],
        }),
      x === `settings` &&
        jsxRuntime.jsx(PlanEditor, {
          p: h,
          q: chapters,
          close: Ee,
          start: he ? pe : null,
          apply: (e) => {
            he ? ae(e.s, e.a) : (A(e), Ee(), k(`تم تحديث خطة الحفظ`));
          },
        }),
      (x === `auth` || x === `login`) &&
        jsxRuntime.jsx(AccountForm, {
          reset: passwordRecovery && !!p && !authError,
          login: x === `login`,
          p: h,
          close: Ee,
          onAuth: de,
        }),
      x === `notifications` &&
        jsxRuntime.jsx(Modal, {
          title: `الإشعارات`,
          close: Ee,
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              _.notices.map((e) =>
                jsxRuntime.jsxs(
                  `button`,
                  {
                    className: `notice`,
                    onClick: () =>
                      e.circle
                        ? j(`community/group/` + e.circle + `/duel/` + e.id)
                        : se(e.id),
                    children: [
                      e.name,
                      ` `,
                      e.kind === `invite`
                        ? `يدعوك لتحدّي الحفظ`
                        : e.kind === `result`
                          ? `أنهى معك تحدّي الحفظ. اعرض النتيجة`
                          : e.kind === `reply`
                            ? `علّق على منشورك`
                            : e.kind === `replyLike`
                              ? `شجّعك على تعليقك`
                              : `شجّعك على منشورك`,
                    ],
                  },
                  e.kind + `:` + e.id + `:` + e.created,
                ),
              ),
              !_.notices.length &&
                jsxRuntime.jsx(`p`, {
                  children: p
                    ? `لا توجد إشعارات بعد.`
                    : `سجّل دخولك لتصلك إشعارات الردود والتشجيع من رفاقك.`,
                }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                onClick: () => (p ? se() : S(`auth`)),
                children: p ? `المجتمع` : `الانضمام إلى رِفقة`,
              }),
            ],
          }),
        }),
      x === `account` &&
        jsxRuntime.jsx(Modal, {
          title: `حسابي`,
          close: Ee,
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [jsxRuntime.jsx(IconUserRound, {}), p.name],
              }),
              jsxRuntime.jsx(UserEmail, {
                user: p,
                onChange: m,
              }),
              jsxRuntime.jsx(`button`, {
                className: `outline`,
                onClick: () => j(`plan`),
                children: `خطتي وتقدّمي`,
              }),
              jsxRuntime.jsxs(`button`, {
                className: `link`,
                onClick: async () => {
                  try {
                    (await c_,
                      await request(`logout`, {}),
                      de(null),
                      j(`home`));
                  } catch (e) {
                    k(errorMessage(e));
                  }
                },
                children: [jsxRuntime.jsx(IconLogOut, {}), ` تسجيل الخروج`],
              }),
              jsxRuntime.jsx(`button`, {
                className: `link`,
                onClick: async () => {
                  try {
                    (await c_,
                      await request(`logout-all`, {}),
                      de(null),
                      j(`home`));
                  } catch (e) {
                    k(errorMessage(e));
                  }
                },
                children: `تسجيل الخروج من كل الأجهزة`,
              }),
            ],
          }),
        }),
      x === `about` &&
        jsxRuntime.jsx(Modal, {
          title: `عن رِفقة`,
          close: Ee,
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              jsxRuntime.jsxs(`p`, {
                children: [
                  `رِفقة للحفظ والمراجعة والتشجيع. النصّ العثماني برواية حفص عن عاصم من`,
                  ` `,
                  jsxRuntime.jsx(`a`, {
                    href: `https://alquran.cloud/api`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `Al Quran Cloud`,
                  }),
                  `، ويضم ١١٤ سورة و٦٢٣٦ آية. التلاوات بأصوات ثمانية قرّاء من`,
                  ` `,
                  jsxRuntime.jsx(`a`, {
                    href: `https://everyayah.com`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `Every Ayah`,
                  }),
                  ` `,
                  `وشبكة Islamic Network.`,
                ],
              }),
              jsxRuntime.jsxs(`p`, {
                children: [
                  `يعتمد عرض مصحف المدينة على تخطيط طبعة ١٤٤١هـ بخط عثمان طه، وخطوط مجمع الملك فهد (QCF4) عبر حزمة`,
                  ` `,
                  jsxRuntime.jsx(`a`, {
                    href: `https://www.npmjs.com/package/quran-qcf4`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `quran-qcf4`,
                  }),
                  `. صُممت الزخارف والإطارات للموقع.`,
                ],
              }),
              jsxRuntime.jsxs(`p`, {
                children: [
                  `تلوين أحكام التجويد بخطوط مجمع الملك فهد عبر مكتبة ترتيل القرآنية (QUL). شرح الآيات من «التفسير الميسّر» لمجمع الملك فهد عبر`,
                  ` `,
                  jsxRuntime.jsx(`a`, {
                    href: `https://api.alquran.cloud/v1/quran/ar.muyassar`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `Al Quran Cloud`,
                  }),
                  `.`,
                ],
              }),
              jsxRuntime.jsxs(`p`, {
                children: [
                  `تُعرض صفحات كتاب «القرآن تدبّر وعمل» لمركز المنهاج، الطبعة الخامسة، من`,
                  ` `,
                  jsxRuntime.jsx(`a`, {
                    href: `https://archive.org/details/quran_20200418`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `أرشيف الإنترنت`,
                  }),
                  `، والكتاب متاح في`,
                  ` `,
                  jsxRuntime.jsx(`a`, {
                    href: `https://quranpedia.net/book/20206`,
                    target: `_blank`,
                    rel: `noreferrer`,
                    children: `الموسوعة القرآنية`,
                  }),
                  `.`,
                ],
              }),
              jsxRuntime.jsx(`p`, {
                children: `فيديوهات رِفقة نصوص تعليمية قصيرة مع رسوم وتعليق صوتي مولّد. تلاوة آيات المصحف بصوت القارئ.`,
              }),
              jsxRuntime.jsx(`p`, {
                children: `يُحفظ تقدّم الزائر على هذا المتصفح. عند إنشاء حساب ينتقل تقدّمك الحالي إليه. منشورات المجتمع والردود ظاهرة لكل الزوّار.`,
              }),
            ],
          }),
        }),
      C &&
        jsxRuntime.jsx(`div`, {
          className: `toast`,
          role: `status`,
          children: C,
        }),
    ],
  });
}
var root = dd.createRoot(document.getElementById(`root`));
Promise.all([
  unpackData(`quran`),
  null,
  unpackData(`madina`),
  unpackData(`opening`),
])
  .then(([e, t, n, r]) =>
    root.render(
      jsxRuntime.jsx(App, {
        q: e,
        account: t,
        book: (function (e, t, n) {
          let r = [
            null,
            ...e.flatMap(({ id: e, verses: t }) =>
              t.map(([t, n, r], i) => ({
                s: e,
                a: i + 1,
                text: t,
                page: n,
                juz: r,
                key: e + `:` + (i + 1),
              })),
            ),
          ];
          return {
            pages: t,
            verses: r,
            numbers: new Map(r.slice(1).map((e, t) => [e.key, t + 1])),
            invocations: n,
          };
        })(e, n, r),
      }),
    ),
  )
  .catch(() =>
    root.render(
      jsxRuntime.jsxs(`div`, {
        className: `error`,
        children: [
          `تعذّر تحميل الموقع`,
          ` `,
          jsxRuntime.jsx(`button`, {
            className: `primary`,
            onClick: () => location.reload(),
            children: `إعادة المحاولة`,
          }),
        ],
      }),
    ),
  );

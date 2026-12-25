import { request } from "../services/account.js";
import {
  React,
  IconBookmark,
  IconExternalLink,
  IconFilm,
  IconPlay,
  IconPlus,
  IconTrash,
  jsxRuntime,
} from "../vendor/icons.js";
import { errorMessage, IconButton, Modal } from "../components/shared.js";
function youtubeId(e) {
  if (typeof e != `string` || e.length > 2048) return null;
  try {
    let t = e.trim(),
      n = new URL(/^https?:\/\//i.test(t) ? t : `https://` + t);
    if (
      ![`http:`, `https:`].includes(n.protocol) ||
      n.port ||
      n.username ||
      n.password
    )
      return null;
    let r = n.hostname.replace(/^www\./, ``),
      i = n.pathname.split(`/`).filter(Boolean),
      a;
    return (
      r === `youtu.be` && i.length === 1 && (a = i[0]),
      [
        `youtube.com`,
        `m.youtube.com`,
        `music.youtube.com`,
        `youtube-nocookie.com`,
      ].includes(r) &&
        (i.length === 1 && i[0] === `watch` && (a = n.searchParams.get(`v`)),
        i.length === 2 &&
          [`embed`, `shorts`, `live`, `v`].includes(i[0]) &&
          (a = i[1])),
      /^[A-Za-z0-9_-]{11}$/.test(a || ``) ? a : null
    );
  } catch {
    return null;
  }
}
var wd = [
    `الكل`,
    `أهمية القرآن`,
    `الثبات`,
    `التشجيع`,
    `للمشاهدة لاحقًا`,
    `يوتيوب`,
  ],
  Td = (e) => `https://www.youtube.com/watch?v=` + e;
function Thumbnail({ video: video }) {
  let [t, n] = React.useState(!1);
  return t
    ? jsxRuntime.jsxs(`div`, {
        className: `backupArt`,
        children: [
          jsxRuntime.jsx(IconFilm, {
            size: 36,
          }),
          ` YouTube`,
        ],
      })
    : jsxRuntime.jsx(`img`, {
        alt: ``,
        src: `https://i.ytimg.com/vi/` + video + `/hqdefault.jpg`,
        onError: () => n(!0),
      });
}
function AddVideo({ close: close, save: save, editor: editor }) {
  let [r, i] = React.useState(``),
    [a, o] = React.useState(``),
    [s, c] = React.useState(1),
    [l, u] = React.useState(!1),
    [d, f] = React.useState(``),
    p = youtubeId(r);
  return jsxRuntime.jsx(Modal, {
    title: `إضافة من يوتيوب`,
    close: close,
    children: jsxRuntime.jsxs(`form`, {
      onSubmit: async function (e) {
        if ((e.preventDefault(), !p))
          f(`ألصق رابط فيديو يوتيوب أو Shorts صالحًا`);
        else {
          u(!0);
          try {
            await save({
              video: p,
              title: a.trim() || `فيديو من يوتيوب`,
              topic: s,
            });
          } catch (e) {
            (f(errorMessage(e)), u(!1));
          }
        }
      },
      className: `stack youtubeForm`,
      children: [
        jsxRuntime.jsxs(`label`, {
          children: [
            `رابط الفيديو`,
            jsxRuntime.jsx(`input`, {
              value: r,
              required: !0,
              onChange: (e) => {
                (i(e.target.value), f(``));
              },
              dir: `ltr`,
              placeholder: `https://youtu.be/…`,
              maxLength: 2048,
              inputMode: `url`,
            }),
          ],
        }),
        p &&
          jsxRuntime.jsxs(`div`, {
            className: `urlPreview`,
            children: [
              jsxRuntime.jsx(
                Thumbnail,
                {
                  video: p,
                },
                p,
              ),
              jsxRuntime.jsxs(`a`, {
                href: Td(p),
                target: `_blank`,
                rel: `noreferrer`,
                children: [
                  `معاينة على يوتيوب `,
                  jsxRuntime.jsx(IconExternalLink, {
                    size: 16,
                  }),
                ],
              }),
            ],
          }),
        jsxRuntime.jsxs(`label`, {
          children: [
            `عنوان الفيديو`,
            jsxRuntime.jsx(`input`, {
              value: a,
              onChange: (e) => o(e.target.value),
              placeholder: `مثلاً، كيف أثبت على الحفظ؟`,
              maxLength: 120,
              required: !0,
            }),
          ],
        }),
        jsxRuntime.jsxs(`label`, {
          children: [
            `التصنيف`,
            jsxRuntime.jsx(`select`, {
              value: s,
              onChange: (e) => c(Number(e.target.value)),
              children: wd.slice(1, 4).map((e, t) =>
                jsxRuntime.jsx(
                  `option`,
                  {
                    value: t + 1,
                    children: e,
                  },
                  t,
                ),
              ),
            }),
          ],
        }),
        jsxRuntime.jsx(`small`, {
          children: `بعد النشر سيظهر الفيديو لكل زوار رِفقة.`,
        }),
        d &&
          jsxRuntime.jsx(`small`, {
            role: `alert`,
            children: d,
          }),
        jsxRuntime.jsx(`button`, {
          className: `primary`,
          disabled: l,
          children: `نشر للجميع`,
        }),
      ],
    }),
  });
}
function Content({ go: go, p: progress, update: update, notify: notify }) {
  let [i, a] = React.useState(0),
    [o, s] = React.useState(null),
    [c, l] = React.useState(``),
    [u, d] = React.useState(null),
    [f, p] = React.useState({
      editor: !1,
      items: [],
    }),
    [m, h] = React.useState(``),
    [g, _] = React.useState(!1),
    { editor: v, items: y } = f,
    b = progress.videos || [],
    [x, S] = React.useState(!0);
  async function C() {
    try {
      (p(await request(`library`)), _(!1));
    } catch {
      _(!0);
    } finally {
      S(!1);
    }
  }
  React.useEffect(() => {
    C();
  }, []);
  function w(e) {
    (h(``), l(e));
  }
  let T = y
    .map((e) => ({
      ...e,
      id: `yt-` + e.video,
    }))
    .filter((e) => (i === 4 ? b.includes(e.id) : !i || e.topic === i));
  return jsxRuntime.jsxs(`section`, {
    className: `contentPage`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row between heading`,
        children: [
          jsxRuntime.jsxs(`h2`, {
            children: [jsxRuntime.jsx(IconFilm, {}), `مكتبة الفيديو`],
          }),
          v &&
            jsxRuntime.jsx(`div`, {
              className: `row manage`,
              children: jsxRuntime.jsxs(`button`, {
                className: `primary`,
                onClick: () => w(`youtube`),
                children: [jsxRuntime.jsx(IconPlus, {}), `إضافة من يوتيوب`],
              }),
            }),
        ],
      }),
      g &&
        jsxRuntime.jsx(`button`, {
          className: `link`,
          onClick: C,
          children: `تعذّر تحديث المكتبة العامة، أعد المحاولة`,
        }),
      jsxRuntime.jsx(`div`, {
        className: `categories`,
        children: [0, 1, 2, 3, 4].map((e) =>
          jsxRuntime.jsxs(
            `button`,
            {
              "aria-pressed": i === e,
              onClick: () => a(e),
              children: [
                e === 4 &&
                  jsxRuntime.jsx(IconBookmark, {
                    size: 16,
                  }),
                wd[e],
              ],
            },
            e,
          ),
        ),
      }),
      jsxRuntime.jsx(`div`, {
        className: `films`,
        children: T.map((e) =>
          jsxRuntime.jsxs(
            `article`,
            {
              className: `film card`,
              children: [
                jsxRuntime.jsxs(`button`, {
                  className: `cover`,
                  "aria-label": `شاهد ` + e.title,
                  onClick: () => s(e),
                  children: [
                    jsxRuntime.jsx(Thumbnail, {
                      video: e.video,
                    }),
                    jsxRuntime.jsx(`span`, {
                      className: `videoPlay`,
                      children: jsxRuntime.jsx(IconPlay, {
                        fill: `currentColor`,
                        size: 21,
                      }),
                    }),
                    jsxRuntime.jsx(`span`, {
                      className: `time`,
                      dir: `ltr`,
                      children: `YouTube`,
                    }),
                  ],
                }),
                jsxRuntime.jsxs(`div`, {
                  className: `row between filmText`,
                  children: [
                    jsxRuntime.jsxs(`div`, {
                      children: [
                        jsxRuntime.jsx(`small`, {
                          className: `row`,
                          children: wd[e.topic],
                        }),
                        jsxRuntime.jsx(`button`, {
                          className: `filmName`,
                          onClick: () => s(e),
                          children: e.title,
                        }),
                      ],
                    }),
                    jsxRuntime.jsxs(`div`, {
                      className: `row clipControls`,
                      children: [
                        v &&
                          jsxRuntime.jsx(IconButton, {
                            label: `حذف من المكتبة`,
                            onClick: () => {
                              (h(``), d(e));
                            },
                            children: jsxRuntime.jsx(IconTrash, {}),
                          }),
                        jsxRuntime.jsx(IconButton, {
                          label: b.includes(e.id)
                            ? `إزالة من قائمة المشاهدة`
                            : `حفظ للمشاهدة لاحقًا`,
                          "aria-pressed": b.includes(e.id),
                          onClick: () =>
                            (function (e) {
                              update({
                                videos: b.includes(e)
                                  ? b.filter((t) => t !== e)
                                  : [e, ...b],
                              });
                            })(e.id),
                          children: jsxRuntime.jsx(IconBookmark, {
                            fill: b.includes(e.id) ? `currentColor` : `none`,
                          }),
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            },
            e.id,
          ),
        ),
      }),
      !g &&
        !T.length &&
        jsxRuntime.jsxs(`div`, {
          className: `card emptyClips`,
          children: [
            jsxRuntime.jsx(IconFilm, {}),
            jsxRuntime.jsx(`p`, {
              children: x
                ? `جارٍ تحميل المكتبة…`
                : i === 4
                  ? `احفظ الفيديوهات لمشاهدتها لاحقًا.`
                  : i
                    ? `لا توجد فيديوهات في هذا القسم.`
                    : v
                      ? `أضف أول فيديو من يوتيوب ليظهر هنا للجميع.`
                      : `لم تُنشر فيديوهات بعد.`,
            }),
          ],
        }),
      v &&
        c === `youtube` &&
        jsxRuntime.jsx(AddVideo, {
          save: async function (e) {
            if (v) {
              if (y.some((t) => t.video === e.video))
                throw Error(`الفيديو منشور بالفعل`);
              (p(await request(`library`, e)),
                a(0),
                w(``),
                notify(`تم نشر الفيديو للجميع`));
            }
          },
          close: () => w(``),
        }),
      u &&
        jsxRuntime.jsx(Modal, {
          title: `حذف الفيديو`,
          close: () => d(null),
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              jsxRuntime.jsxs(`p`, {
                children: [`حذف «`, u.title, `» من المكتبة العامة للجميع؟`],
              }),
              m &&
                jsxRuntime.jsx(`small`, {
                  role: `alert`,
                  children: m,
                }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                onClick: async function () {
                  try {
                    (p(
                      await request(`library`, {
                        remove: !0,
                        video: u.video,
                      }),
                    ),
                      d(null),
                      notify(`تم حذف الفيديو من المكتبة`));
                  } catch (e) {
                    h(errorMessage(e));
                  }
                },
                children: `تأكيد الحذف`,
              }),
            ],
          }),
        }),
      o &&
        jsxRuntime.jsx(Modal, {
          title: o.title,
          wide: !0,
          close: () => s(null),
          children: jsxRuntime.jsx(`div`, {
            className: `screen`,
            children:
              o.video &&
              jsxRuntime.jsxs(jsxRuntime.Fragment, {
                children: [
                  jsxRuntime.jsx(`iframe`, {
                    title: o.title,
                    src:
                      `https://www.youtube-nocookie.com/embed/` +
                      o.video +
                      `?autoplay=1&playsinline=1`,
                    referrerPolicy: `strict-origin-when-cross-origin`,
                    allow: `accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen`,
                    allowFullScreen: !0,
                  }),
                  jsxRuntime.jsxs(`div`, {
                    className: `row between`,
                    children: [
                      jsxRuntime.jsx(`small`, {
                        children: `قد يمنع صاحب الفيديو عرضه خارج يوتيوب.`,
                      }),
                      jsxRuntime.jsxs(`a`, {
                        className: `primary`,
                        href: Td(o.video),
                        target: `_blank`,
                        rel: `noreferrer`,
                        children: [
                          `فتح في يوتيوب `,
                          jsxRuntime.jsx(IconExternalLink, {}),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
          }),
        }),
    ],
  });
}
export { Content };

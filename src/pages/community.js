import { request } from "../services/account.js";
import {
  React,
  IconArrowLeft,
  IconArrowRight,
  IconBadgeCheck,
  IconChevronLeft,
  IconCopy,
  IconHeart,
  IconKeyRound,
  IconLock,
  IconLogOut,
  IconMessageCircle,
  IconMessagesSquare,
  IconPlus,
  IconRefreshCw,
  IconSend,
  IconTrash,
  IconTrophy,
  IconUserMinus,
  IconUserPlus,
  IconUsers,
  jsxRuntime,
} from "../vendor/icons.js";
import { arabicNumber } from "../utils/format.js";
import {
  errorMessage,
  IconButton,
  Modal,
  Avatar,
} from "../components/shared.js";
import { Quiz, DuelList, Cf } from "./quiz.js";
function timeAgo(e) {
  let t = Math.floor((Date.now() - e) / 6e4);
  return e
    ? t < 1
      ? `الآن`
      : t < 60
        ? `منذ ` + arabicNumber(t) + ` د`
        : t < 1440
          ? `منذ ` + arabicNumber(Math.floor(t / 60)) + ` س`
          : new Date(e).toLocaleDateString(`ar-EG`)
    : `رسالة ترحيبية`;
}
function Composer({
  send: send,
  id: id,
  user: user,
  initial = ``,
  privatePost: privatePost,
}) {
  let [a, o] = React.useState(initial),
    [s, c] = React.useState(!1);
  return jsxRuntime.jsxs(`form`, {
    onSubmit: async function (n) {
      (n.preventDefault(),
        c(!0),
        (await send(`post`, {
          id: id,
          message: a,
        })) && o(``),
        c(!1));
    },
    className: `composer ` + (id ? `reply` : `card`),
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row`,
        children: [
          jsxRuntime.jsx(Avatar, {
            user: user,
          }),
          jsxRuntime.jsx(`textarea`, {
            value: a,
            rows: id ? 1 : 2,
            placeholder: id
              ? `اكتب ردًا مشجّعًا…`
              : privatePost
                ? `رسالتك لأعضاء المجموعة فقط…`
                : `شارك إنجازك أو شجّع رفاقك…`,
            onChange: (e) => o(e.target.value),
            maxLength: 600,
            required: !0,
          }),
        ],
      }),
      jsxRuntime.jsxs(`button`, {
        disabled: s || !a.trim(),
        className: `primary compact`,
        children: [
          id ? `إرسال` : `نشر المشاركة`,
          jsxRuntime.jsx(IconSend, {
            size: 17,
          }),
        ],
      }),
    ],
  });
}
function Message({ m: m, user: user, send: send, admin: admin }) {
  let [i, a] = React.useState(!1);
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row`,
        children: [
          jsxRuntime.jsx(Avatar, {
            user: {
              ...m,
              id: m.owner,
            },
          }),
          jsxRuntime.jsxs(`div`, {
            className: `grow`,
            children: [
              jsxRuntime.jsxs(`b`, {
                className: `row`,
                children: [
                  m.name,
                  m.owner === 1 &&
                    jsxRuntime.jsx(IconBadgeCheck, {
                      size: 17,
                      color: `var(--accent)`,
                    }),
                ],
              }),
              jsxRuntime.jsx(`small`, {
                children: timeAgo(m.created),
              }),
            ],
          }),
          (admin || user?.id === m.owner) &&
            jsxRuntime.jsx(IconButton, {
              label: `حذف`,
              onClick: () => a(!0),
              children: jsxRuntime.jsx(IconTrash, {
                size: 17,
              }),
            }),
        ],
      }),
      jsxRuntime.jsx(`div`, {
        className: `message`,
        children: m.body,
      }),
      i &&
        jsxRuntime.jsx(Modal, {
          title: `هل تريد الحذف؟`,
          close: () => a(!1),
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              jsxRuntime.jsx(`p`, {
                children: `ستُحذف المشاركة والردود المرتبطة بها نهائيًا.`,
              }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                onClick: () =>
                  send(`delete`, {
                    id: m.id,
                  }),
                children: `تأكيد الحذف`,
              }),
            ],
          }),
        }),
    ],
  });
}
function Cheer({ m: m, send: send, reply = !1 }) {
  let [r, i] = React.useState(!1),
    a = m.liked ? `إلغاء التشجيع` : `تشجيع`;
  return jsxRuntime.jsxs(`button`, {
    type: `button`,
    disabled: r,
    "aria-busy": r,
    "aria-pressed": !!m.liked,
    "aria-label": a + (reply ? ` على التعليق` : ``),
    onClick: async function () {
      if (!r) {
        i(!0);
        try {
          await send(`heart`, {
            id: m.id,
            liked: !m.liked,
          });
        } finally {
          i(!1);
        }
      }
    },
    className: `cheer ` + (m.liked ? `liked` : ``),
    children: [
      jsxRuntime.jsx(IconHeart, {
        size: 18,
        fill: m.liked ? `currentColor` : `none`,
      }),
      jsxRuntime.jsx(`span`, {
        children: m.liked ? `شجّعت` : `تشجيع`,
      }),
      m.hearts > 0 &&
        jsxRuntime.jsx(`b`, {
          children: arabicNumber(m.hearts),
        }),
    ],
  });
}
function Post({
  post: post,
  mini: mini,
  open: open,
  user: user,
  send: send,
  selected: selected,
  admin: admin,
}) {
  let [s, c] = React.useState(selected === post.id);
  return jsxRuntime.jsxs(`article`, {
    id: `p` + post.id,
    className: mini ? `mini` : `card`,
    children: [
      jsxRuntime.jsx(Message, {
        m: post,
        user: user,
        send: send,
        admin: admin,
      }),
      jsxRuntime.jsxs(`div`, {
        className: `row actions`,
        children: [
          jsxRuntime.jsx(Cheer, {
            m: post,
            send: send,
          }),
          jsxRuntime.jsxs(`button`, {
            onClick: () => (mini ? open(post.id) : c(!s)),
            children: [
              jsxRuntime.jsx(IconMessageCircle, {
                size: 18,
              }),
              ` `,
              post.replies.length
                ? arabicNumber(post.replies.length) + ` ردود`
                : `تعليق`,
            ],
          }),
        ],
      }),
      !mini &&
        s &&
        jsxRuntime.jsxs(`div`, {
          className: `thread`,
          children: [
            post.replies.map((e) =>
              jsxRuntime.jsxs(
                `div`,
                {
                  children: [
                    jsxRuntime.jsx(Message, {
                      m: e,
                      user: user,
                      send: send,
                      admin: admin,
                    }),
                    jsxRuntime.jsx(Cheer, {
                      m: e,
                      send: send,
                      reply: !0,
                    }),
                  ],
                },
                e.id,
              ),
            ),
            jsxRuntime.jsx(Composer, {
              id: post.id,
              user: user,
              send: send,
            }),
          ],
        }),
    ],
  });
}
function GroupAccess(e) {
  let { user: t, auth: n, group: r } = e,
    [i, a] = React.useState(``);
  function o(e) {
    (a(e), n());
  }
  return t
    ? r
      ? jsxRuntime.jsx(
          Room,
          {
            ...e,
          },
          t.id + `:` + r,
        )
      : jsxRuntime.jsx(
          Groups,
          {
            ...e,
            initialAction: i,
          },
          t.id,
        )
    : jsxRuntime.jsxs(`section`, {
        className: `card joinIntro`,
        children: [
          jsxRuntime.jsx(`div`, {
            className: `emblem`,
            children: jsxRuntime.jsx(IconLock, {}),
          }),
          jsxRuntime.jsx(`h2`, {
            children: `مجموعة خاصة بك وبأصدقائك`,
          }),
          jsxRuntime.jsx(`p`, {
            children: `أنشئ مجموعة وشارك رمز الدعوة مع أصدقائك، أو انضم برمز وصل إليك. تبقى المشاركات والتحديات داخل المجموعة.`,
          }),
          jsxRuntime.jsxs(`div`, {
            className: `row groupGuest`,
            children: [
              jsxRuntime.jsxs(`button`, {
                className: `primary`,
                onClick: () => o(`create`),
                children: [
                  jsxRuntime.jsx(IconPlus, {
                    size: 17,
                  }),
                  `إنشاء مجموعة`,
                ],
              }),
              jsxRuntime.jsxs(`button`, {
                className: `outline`,
                onClick: () => o(`join`),
                children: [
                  jsxRuntime.jsx(IconKeyRound, {
                    size: 17,
                  }),
                  `انضمام برمز`,
                ],
              }),
            ],
          }),
          jsxRuntime.jsxs(`button`, {
            className: `link`,
            onClick: () => o(``),
            children: [
              `دخول أو إنشاء حساب `,
              jsxRuntime.jsx(IconUserPlus, {
                size: 18,
              }),
            ],
          }),
        ],
      });
}
function Groups({
  go: go,
  user: user,
  auth: auth,
  initialAction: initialAction,
  notify: notify,
  pickGroup: pickGroup,
}) {
  let [o, s] = React.useState(null),
    [c, l] = React.useState(initialAction),
    [u, d] = React.useState(!1),
    [f, p] = React.useState(``),
    [m, h] = React.useState(!1);
  function g() {
    (p(``),
      d(!1),
      request(`circles`, {
        action: `list`,
      })
        .then((e) => s(e.items))
        .catch((e) => {
          (d(e.status === 401), p(errorMessage(e)));
        }));
  }
  React.useEffect(g, [user]);
  let _ = c === `create`;
  function v(e) {
    (p(``), l(e));
  }
  return jsxRuntime.jsxs(`section`, {
    className: `card groupList`,
    children: [
      jsxRuntime.jsxs(`div`, {
        className: `row between groupActions`,
        children: [
          jsxRuntime.jsxs(`h2`, {
            children: [
              jsxRuntime.jsx(IconLock, {}),
              pickGroup ? `اختر مجموعة لتحدّي صديق` : `مجموعاتي الخاصة`,
            ],
          }),
          jsxRuntime.jsxs(`div`, {
            className: `row`,
            children: [
              jsxRuntime.jsxs(`button`, {
                className: `primary`,
                onClick: () => v(`create`),
                children: [jsxRuntime.jsx(IconPlus, {}), `إنشاء مجموعة`],
              }),
              jsxRuntime.jsxs(`button`, {
                className: `outline`,
                onClick: () => v(`join`),
                children: [jsxRuntime.jsx(IconKeyRound, {}), `انضمام برمز`],
              }),
            ],
          }),
        ],
      }),
      u &&
        jsxRuntime.jsx(`button`, {
          className: `link`,
          onClick: auth,
          children: `انتهت جلسة الدخول. سجّل الدخول مجددًا للمتابعة.`,
        }),
      !u &&
        !c &&
        f &&
        jsxRuntime.jsxs(`button`, {
          className: `link`,
          onClick: g,
          children: [f, ` · حاول مجددًا`],
        }),
      o?.length === 0 &&
        jsxRuntime.jsxs(`div`, {
          className: `joinIntro`,
          children: [
            jsxRuntime.jsx(`div`, {
              className: `emblem`,
              children: jsxRuntime.jsx(IconUsers, {}),
            }),
            jsxRuntime.jsx(`h2`, {
              children: `ابدأ حلقة مع رفاقك`,
            }),
            jsxRuntime.jsx(`p`, {
              children: `ادعُ من تحبّ برمز خاص، وشاركوا إنجازاتكم ونتائج تحدّياتكم معًا.`,
            }),
          ],
        }),
      jsxRuntime.jsx(`div`, {
        className: `rooms`,
        children: o?.map((n) =>
          jsxRuntime.jsxs(
            `button`,
            {
              className: `roomLink row`,
              onClick: () =>
                go(`community/group/` + n.id + (pickGroup ? `/invite` : ``)),
              children: [
                jsxRuntime.jsx(`span`, {
                  className: `emblem`,
                  children: jsxRuntime.jsx(IconUsers, {}),
                }),
                jsxRuntime.jsxs(`div`, {
                  className: `grow`,
                  children: [
                    jsxRuntime.jsx(`b`, {
                      children: n.name,
                    }),
                    jsxRuntime.jsxs(`small`, {
                      children: [
                        user.id === n.owner ? `أنت المنشئ` : `عضو`,
                        ` · عدد الأعضاء `,
                        arabicNumber(n.size),
                      ],
                    }),
                  ],
                }),
                jsxRuntime.jsx(IconChevronLeft, {}),
              ],
            },
            n.id,
          ),
        ),
      }),
      c &&
        jsxRuntime.jsx(Modal, {
          title: _ ? `إنشاء مجموعة خاصة` : `الانضمام إلى مجموعة`,
          close: () => v(``),
          children: jsxRuntime.jsxs(`form`, {
            className: `stack`,
            onSubmit: async function (t) {
              (t.preventDefault(), h(!0), p(``));
              try {
                let n = await request(`circles`, {
                  action: c,
                  ...Object.fromEntries(new FormData(t.currentTarget)),
                });
                (notify(
                  _
                    ? `أُنشئت المجموعة. يمكنك نسخ رمز الدعوة الآن.`
                    : `انضممت إلى المجموعة`,
                ),
                  go(`community/group/` + n.id));
              } catch (e) {
                (d(e.status === 401), p(errorMessage(e)));
              } finally {
                h(!1);
              }
            },
            children: [
              _
                ? jsxRuntime.jsxs(`label`, {
                    children: [
                      `اسم المجموعة`,
                      jsxRuntime.jsx(`input`, {
                        name: `name`,
                        required: !0,
                        minLength: 2,
                        maxLength: 48,
                        placeholder: `مثلًا، رفاق الفجر`,
                      }),
                    ],
                  })
                : jsxRuntime.jsxs(`label`, {
                    children: [
                      `رمز الدعوة`,
                      jsxRuntime.jsx(`input`, {
                        name: `invite`,
                        required: !0,
                        dir: `ltr`,
                        autoComplete: `off`,
                        maxLength: 64,
                      }),
                    ],
                  }),
              jsxRuntime.jsx(`small`, {
                children: _
                  ? `ستحصل على رمز دعوة يمكنك إرساله لأصدقائك.`
                  : `اطلب الرمز من منشئ المجموعة. سيظهر اسمك لأعضائها.`,
              }),
              f &&
                jsxRuntime.jsx(`small`, {
                  role: `alert`,
                  children: f,
                }),
              u
                ? jsxRuntime.jsx(`button`, {
                    className: `primary`,
                    type: `button`,
                    onClick: auth,
                    children: `سجّل الدخول مجددًا`,
                  })
                : jsxRuntime.jsx(`button`, {
                    className: `primary`,
                    disabled: m,
                    children: m
                      ? `جارٍ الحفظ…`
                      : _
                        ? `إنشاء المجموعة`
                        : `انضمام`,
                  }),
            ],
          }),
        }),
    ],
  });
}
function Room({
  group: group,
  go: go,
  user: user,
  notify: notify,
  q: chapters,
  read: read,
  refresh: refresh,
  roomTab: roomTab,
  duelId: duelId,
}) {
  let [l, u] = React.useState(null),
    [d, f] = React.useState(
      [`duel`, `quiz`, `invite`].includes(roomTab)
        ? `quiz`
        : roomTab === `people`
          ? `people`
          : `feed`,
    ),
    [p, m] = React.useState(null),
    [h, g] = React.useState(``),
    [_, v] = React.useState(!1),
    y = React.useRef(0);
  async function b(n, i = {}) {
    let a = ++y.current;
    try {
      let o = await request(`circles`, {
        ...i,
        group: group,
        action: n,
      });
      return n === `leave` || n === `disband`
        ? (go(`community/groups`), !0)
        : (a === y.current && (u(o), g(``)),
          n === `post` && notify(`نُشرت مشاركتك داخل المجموعة فقط`),
          !0);
    } catch (e) {
      return (
        n === `view`
          ? a === y.current && (g(errorMessage(e)), u(null))
          : notify(errorMessage(e)),
        !1
      );
    }
  }
  React.useEffect(() => {
    b(`view`);
    let e = setInterval(() => {
      document.hidden || b(`view`);
    }, 1e4);
    return () => {
      (clearInterval(e), y.current++);
    };
  }, []);
  let x = () => go(`community/groups`);
  if (!l)
    return jsxRuntime.jsxs(`div`, {
      className: `card stack`,
      children: [
        jsxRuntime.jsx(`button`, {
          className: `link`,
          onClick: x,
          children: `العودة إلى مجموعاتي`,
        }),
        h
          ? jsxRuntime.jsxs(`button`, {
              className: `link`,
              onClick: () => b(`view`),
              children: [h, ` · أعد المحاولة`],
            })
          : `جارٍ فتح المجموعة…`,
      ],
    });
  let S = l.owner === user.id;
  return jsxRuntime.jsxs(`div`, {
    className: `room`,
    children: [
      jsxRuntime.jsxs(`button`, {
        className: `link`,
        onClick: x,
        children: [
          jsxRuntime.jsx(IconArrowRight, {
            size: 17,
          }),
          `مجموعاتي`,
        ],
      }),
      jsxRuntime.jsxs(`div`, {
        className: `row roomTitle`,
        children: [
          jsxRuntime.jsx(`span`, {
            className: `emblem`,
            children: jsxRuntime.jsx(IconLock, {}),
          }),
          jsxRuntime.jsxs(`div`, {
            className: `grow`,
            children: [
              jsxRuntime.jsx(`h2`, {
                children: l.name,
              }),
              jsxRuntime.jsxs(`small`, {
                children: [
                  `مجموعة خاصة · عدد الأعضاء `,
                  arabicNumber(l.members.length),
                ],
              }),
            ],
          }),
        ],
      }),
      jsxRuntime.jsx(`div`, {
        className: `topicTabs`,
        children: [
          [`feed`, `المشاركات`, IconMessageCircle],
          [`quiz`, `تحدياتنا`, IconTrophy],
          [`people`, `الأعضاء`, IconUsers],
        ].map(([n, r, i]) =>
          jsxRuntime.jsxs(
            `button`,
            {
              "aria-pressed": d === n,
              onClick: () => {
                if (roomTab)
                  return go(
                    `community/group/` + group + (n === `feed` ? `` : `/` + n),
                  );
                (f(n), b(`view`));
              },
              children: [
                jsxRuntime.jsx(i, {
                  size: 17,
                }),
                r,
              ],
            },
            n,
          ),
        ),
      }),
      d === `quiz`
        ? jsxRuntime.jsx(Cf, {
            q: chapters,
            read: read,
            user: user,
            group: group,
            room: l,
            go: go,
            notify: notify,
            refresh: refresh,
            duelId: duelId,
            initialInvite: roomTab === `invite`,
          })
        : jsxRuntime.jsxs(`div`, {
            className: `roomGrid`,
            children: [
              jsxRuntime.jsx(`div`, {
                className: `stack`,
                children:
                  d === `people`
                    ? jsxRuntime.jsxs(`section`, {
                        className: `card members`,
                        children: [
                          jsxRuntime.jsx(`h2`, {
                            children: `أعضاء المجموعة`,
                          }),
                          l.members.map((e) =>
                            jsxRuntime.jsxs(
                              `div`,
                              {
                                className: `row member`,
                                children: [
                                  jsxRuntime.jsx(Avatar, {
                                    user: e,
                                  }),
                                  jsxRuntime.jsx(`b`, {
                                    className: `grow`,
                                    children: e.name,
                                  }),
                                  l.owner === e.id
                                    ? jsxRuntime.jsx(`small`, {
                                        children: `المنشئ`,
                                      })
                                    : S &&
                                      jsxRuntime.jsx(IconButton, {
                                        label: `إزالة ` + e.name,
                                        onClick: () =>
                                          m({
                                            action: `remove`,
                                            id: e.id,
                                            title: `إزالة ` + e.name + `؟`,
                                            text: `سيُغيّر رمز الدعوة تلقائيًا لمنع العودة بالرمز السابق.`,
                                          }),
                                        children: jsxRuntime.jsx(
                                          IconUserMinus,
                                          {},
                                        ),
                                      }),
                                ],
                              },
                              e.id,
                            ),
                          ),
                          jsxRuntime.jsx(`button`, {
                            className: `link danger`,
                            onClick: () =>
                              m(
                                S
                                  ? {
                                      action: `disband`,
                                      title: `حذف المجموعة؟`,
                                      text: `ستُحذف المجموعة وكل مشاركاتها ونتائجها نهائيًا لجميع الأعضاء.`,
                                    }
                                  : {
                                      action: `leave`,
                                      title: `مغادرة المجموعة؟`,
                                      text: `ستبقى مشاركاتك السابقة وتُزال نتائجك من الترتيب.`,
                                    },
                              ),
                            children: S
                              ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
                                  children: [
                                    jsxRuntime.jsx(IconTrash, {}),
                                    `حذف المجموعة`,
                                  ],
                                })
                              : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                                  children: [
                                    jsxRuntime.jsx(IconLogOut, {}),
                                    `مغادرة المجموعة`,
                                  ],
                                }),
                          }),
                        ],
                      })
                    : jsxRuntime.jsxs(jsxRuntime.Fragment, {
                        children: [
                          jsxRuntime.jsx(DuelList, {
                            room: l,
                            go: go,
                            activeOnly: !0,
                          }),
                          jsxRuntime.jsx(Composer, {
                            user: user,
                            send: b,
                            privatePost: !0,
                          }),
                          l.posts.map((e) =>
                            jsxRuntime.jsx(
                              Post,
                              {
                                post: e,
                                user: user,
                                send: b,
                                admin: S,
                              },
                              e.id,
                            ),
                          ),
                          !l.posts.length &&
                            jsxRuntime.jsx(`div`, {
                              className: `card`,
                              children: jsxRuntime.jsx(`p`, {
                                children: `لا توجد مشاركات بعد. ابدأ بسؤال رفاقك عن وِرد اليوم.`,
                              }),
                            }),
                        ],
                      }),
              }),
              jsxRuntime.jsxs(`aside`, {
                className: `stack`,
                children: [
                  S &&
                    jsxRuntime.jsxs(`section`, {
                      className: `card inviteCard`,
                      children: [
                        jsxRuntime.jsxs(`h2`, {
                          children: [
                            jsxRuntime.jsx(IconKeyRound, {}),
                            `دعوة الأصدقاء`,
                          ],
                        }),
                        jsxRuntime.jsx(`p`, {
                          children: `كل من يملك الرمز يستطيع الانضمام. شاركه مع أصدقائك فقط.`,
                        }),
                        jsxRuntime.jsxs(`div`, {
                          className: `row codeBox`,
                          children: [
                            jsxRuntime.jsx(`input`, {
                              "aria-label": `رمز الدعوة`,
                              dir: `ltr`,
                              readOnly: !0,
                              value: l.invite,
                              onClick: (e) => e.target.select(),
                            }),
                            jsxRuntime.jsx(IconButton, {
                              label: `نسخ الرمز`,
                              onClick: async function () {
                                try {
                                  (await navigator.clipboard.writeText(
                                    l.invite,
                                  ),
                                    notify(`نُسخ رمز الدعوة`));
                                } catch {
                                  (document
                                    .querySelector(`.codeBox input`)
                                    .select(),
                                    notify(`حدّدت الرمز لنسخه يدويًا`));
                                }
                              },
                              children: jsxRuntime.jsx(IconCopy, {}),
                            }),
                          ],
                        }),
                        jsxRuntime.jsxs(`button`, {
                          className: `link`,
                          onClick: () =>
                            m({
                              action: `renew`,
                              title: `تغيير رمز الدعوة؟`,
                              text: `سيتوقف الرمز السابق عن العمل ولن يتأثر الأعضاء الحاليون.`,
                            }),
                          children: [
                            jsxRuntime.jsx(IconRefreshCw, {
                              size: 16,
                            }),
                            `تغيير الرمز`,
                          ],
                        }),
                      ],
                    }),
                  jsxRuntime.jsxs(`button`, {
                    className: `roomQuiz`,
                    onClick: () => go(`community/group/` + group + `/invite`),
                    children: [
                      jsxRuntime.jsx(IconTrophy, {}),
                      `تحدَّ أصدقاءك`,
                      jsxRuntime.jsx(IconChevronLeft, {}),
                    ],
                  }),
                ],
              }),
            ],
          }),
      p &&
        jsxRuntime.jsx(Modal, {
          title: p.title,
          close: () => m(null),
          children: jsxRuntime.jsxs(`div`, {
            className: `stack`,
            children: [
              jsxRuntime.jsx(`p`, {
                children: p.text,
              }),
              jsxRuntime.jsx(`button`, {
                className: `primary`,
                disabled: _,
                onClick: async function () {
                  (v(!0),
                    await b(p.action, {
                      id: p.id,
                    }),
                    m(null),
                    v(!1));
                },
                children: `تأكيد`,
              }),
            ],
          }),
        }),
    ],
  });
}
function Community(e) {
  let {
      mini: t,
      feed: n,
      open: r,
      user: i,
      send: a,
      selected: o,
      draft: s,
      refresh: c,
      tab: l,
      go: u,
      group: d,
    } = e,
    f =
      l === `group` ? `groups` : l === `challenges` || l === `groups` ? l : ``,
    p = jsxRuntime.jsxs(jsxRuntime.Fragment, {
      children: [
        n.error &&
          jsxRuntime.jsx(`button`, {
            className: `link`,
            onClick: c,
            children: `تعذّر التحديث، أعد المحاولة`,
          }),
        (t ? n.posts.slice(0, 1) : n.posts).map((e) =>
          jsxRuntime.jsx(
            Post,
            {
              post: e,
              mini: t,
              open: r,
              user: i,
              send: a,
              selected: o,
            },
            e.id,
          ),
        ),
      ],
    });
  return t
    ? jsxRuntime.jsxs(`section`, {
        className: `card community`,
        children: [
          jsxRuntime.jsxs(`div`, {
            className: `row between`,
            children: [
              jsxRuntime.jsxs(`h2`, {
                children: [jsxRuntime.jsx(IconUsers, {}), `مجتمع رِفقة`],
              }),
              jsxRuntime.jsxs(`button`, {
                className: `link`,
                onClick: () => r(),
                children: [
                  `عرض الكل `,
                  jsxRuntime.jsx(IconChevronLeft, {
                    size: 16,
                  }),
                ],
              }),
            ],
          }),
          p,
        ],
      })
    : jsxRuntime.jsxs(`section`, {
        className: `social hub`,
        children: [
          !d &&
            jsxRuntime.jsxs(`div`, {
              className: `hubBanner`,
              children: [
                jsxRuntime.jsx(`h1`, {
                  children: `مجتمع رِفقة`,
                }),
                jsxRuntime.jsx(`p`, {
                  children: `شارك وِردك، واختبر حفظك، وشجّع رفاقك.`,
                }),
              ],
            }),
          jsxRuntime.jsx(`div`, {
            className: `hubTabs`,
            children: [
              [``, `المشاركات`, IconMessagesSquare],
              [`challenges`, `التحديات`, IconTrophy],
              [`groups`, `المجموعات`, IconUsers],
            ].map(([e, t, n]) =>
              jsxRuntime.jsxs(
                `button`,
                {
                  "aria-pressed": f === e,
                  onClick: () => u(`community` + (e ? `/` + e : ``)),
                  children: [jsxRuntime.jsx(n, {}), t],
                },
                e,
              ),
            ),
          }),
          f === `challenges`
            ? jsxRuntime.jsx(Quiz, {
                ...e,
              })
            : f === `groups`
              ? jsxRuntime.jsx(GroupAccess, {
                  ...e,
                })
              : jsxRuntime.jsxs(`div`, {
                  className: `roomGrid feedGrid`,
                  children: [
                    jsxRuntime.jsxs(`div`, {
                      className: `stack`,
                      children: [
                        jsxRuntime.jsx(Composer, {
                          user: i,
                          send: a,
                          initial: s,
                        }),
                        p,
                      ],
                    }),
                    jsxRuntime.jsxs(`aside`, {
                      className: `stack`,
                      children: [
                        jsxRuntime.jsxs(`section`, {
                          className: `card dailyBox`,
                          children: [
                            jsxRuntime.jsx(IconTrophy, {}),
                            jsxRuntime.jsx(`h2`, {
                              children: `تحدّي اليوم`,
                            }),
                            jsxRuntime.jsx(`p`, {
                              children: `أكمل الآية، أو رتّب الآيات، أو تعرّف على السورة.`,
                            }),
                            jsxRuntime.jsxs(`button`, {
                              className: `primary`,
                              onClick: () => u(`community/challenges`),
                              children: [
                                `اختبر حفظك`,
                                jsxRuntime.jsx(IconArrowLeft, {
                                  size: 18,
                                }),
                              ],
                            }),
                          ],
                        }),
                        jsxRuntime.jsxs(`section`, {
                          className: `card friendBox`,
                          children: [
                            jsxRuntime.jsxs(`h2`, {
                              children: [
                                jsxRuntime.jsx(IconLock, {}),
                                `مجموعة الأصدقاء`,
                              ],
                            }),
                            jsxRuntime.jsx(`p`, {
                              children: `اختر رفيقًا من مجموعتك وتنافسا في جولة خاصة من خمسة أسئلة.`,
                            }),
                            jsxRuntime.jsxs(`button`, {
                              className: `link`,
                              onClick: () => u(`community/groups`),
                              children: [
                                `إنشاء مجموعة أو الانضمام`,
                                jsxRuntime.jsx(IconChevronLeft, {
                                  size: 17,
                                }),
                              ],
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
export { Community };

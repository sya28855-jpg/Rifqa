import { mediaFile } from "../utils/assets.js";
import { React, IconX, jsxRuntime } from "../vendor/icons.js";
import { arabicNumber, dateKey } from "../utils/format.js";
function streakDays(e) {
  let t = new Set(Object.values(e.marks)),
    n = 0,
    r = +!t.has(dateKey());
  for (; t.has(dateKey(-r++));) n++;
  return n;
}
function errorMessage(e) {
  return e instanceof TypeError || e instanceof SyntaxError
    ? `تعذّر الاتصال بالخادم. حاول مجددًا.`
    : e.message;
}
function IconButton({ label: label, children: children, cls = ``, ...r }) {
  return jsxRuntime.jsx(`button`, {
    type: `button`,
    className: `icon ` + cls,
    title: label,
    "aria-label": label,
    ...r,
    children: children,
  });
}
function Modal({
  title: title,
  close: close,
  children: children,
  wide = !1,
  cls: cls,
  heading: heading,
}) {
  let o = React.useRef(null);
  return (
    React.useEffect(() => {
      let e = o.current,
        t = document.body.style.overflow;
      return (
        e.showModal(),
        (document.body.style.overflow = `hidden`),
        () => {
          ((document.body.style.overflow = t), e.close());
        }
      );
    }, []),
    jsxRuntime.jsx(`dialog`, {
      className: cls || (wide ? `wide` : ``),
      ref: o,
      onCancel: (e) => {
        (e.stopPropagation(), close());
      },
      onClick: (e) => {
        e.target === o.current && close();
      },
      "aria-label": title,
      children: jsxRuntime.jsxs(`div`, {
        className: `modal`,
        children: [
          jsxRuntime.jsxs(`div`, {
            className: `row between`,
            children: [
              jsxRuntime.jsx(`h2`, {
                children: heading || title,
              }),
              jsxRuntime.jsx(IconButton, {
                label: `إغلاق`,
                onClick: close,
                children: jsxRuntime.jsx(IconX, {}),
              }),
            ],
          }),
          children,
        ],
      }),
    })
  );
}
function Avatar({ user: user }) {
  return user?.id === 1 || user?.owner === 1
    ? jsxRuntime.jsx(`span`, {
        className: `avatar team`,
        children: jsxRuntime.jsx(`img`, {
          src: mediaFile(`/logo.svg`),
          alt: ``,
        }),
      })
    : jsxRuntime.jsx(`span`, {
        className: `avatar tone` + ((user?.id || user?.owner || 0) % 4),
        children: (user?.name || `رفيق`)[0],
      });
}
function Frame({ n: n }) {
  return jsxRuntime.jsxs(`span`, {
    className: `frame`,
    children: [
      jsxRuntime.jsxs(`svg`, {
        viewBox: `0 0 40 40`,
        "aria-hidden": `true`,
        children: [
          [0, 45].map((e) =>
            jsxRuntime.jsx(
              `rect`,
              {
                x: `6.5`,
                y: `6.5`,
                width: `27`,
                height: `27`,
                rx: `5`,
                transform: `rotate(` + e + ` 20 20)`,
              },
              e,
            ),
          ),
          jsxRuntime.jsx(`circle`, {
            cx: `20`,
            cy: `20`,
            r: `12.5`,
          }),
        ],
      }),
      arabicNumber(n),
    ],
  });
}
export { streakDays, errorMessage, IconButton, Modal, Avatar, Frame };

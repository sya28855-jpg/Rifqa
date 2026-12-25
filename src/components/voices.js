import { storage } from "../services/account.js";
import {
  React,
  IconCheck,
  IconChevronDown,
  IconHeart,
  IconMic,
  IconSearch,
  jsxRuntime,
} from "../vendor/icons.js";
import { normalizeArabic } from "../utils/format.js";
import { Modal } from "./shared.js";
import { reciters } from "../services/reciters.js";
function VoicePicker({ reciter: reciter, setReciter: setReciter }) {
  let [n, r] = React.useState(!1),
    [o, s] = React.useState(``),
    [c, l] = React.useState(!1),
    [u, d] = React.useState(() => {
      let e = storage.read(`mushaf-favorites`, []);
      return Array.isArray(e)
        ? e.filter((e) => Object.hasOwn(reciters, e))
        : [];
    });
  function f(e) {
    return jsxRuntime.jsx("img", {
      alt: "",
      src:
        "./assets/images/reciters/" +
        e +
        (["husary", "mahermuaiqly", "haitham", "yasser", "baleela"].includes(e)
          ? ".png"
          : ".jpg"),
      loading: "lazy",
      decoding: "async",
    });
  }
  let p = (c ? u : Object.keys(reciters)).filter((e) =>
    normalizeArabic(reciters[e][0]).includes(normalizeArabic(o.trim())),
  );
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      jsxRuntime.jsxs(`button`, {
        className: `voiceChoice`,
        "aria-label": `اختر القارئ`,
        onClick: () => {
          (s(``), l(!1), r(!0));
        },
        children: [
          f(reciter),
          ` `,
          reciters[reciter][1],
          ` `,
          jsxRuntime.jsx(IconChevronDown, {
            size: 16,
          }),
        ],
      }),
      n &&
        jsxRuntime.jsxs(Modal, {
          cls: `voiceList`,
          title: `اختر القارئ`,
          close: () => r(!1),
          children: [
            jsxRuntime.jsxs(`div`, {
              className: `voiceFilter`,
              children: [
                jsxRuntime.jsxs(`label`, {
                  children: [
                    jsxRuntime.jsx(IconSearch, {
                      size: 18,
                    }),
                    jsxRuntime.jsx(`input`, {
                      type: `search`,
                      placeholder: `ابحث عن قارئ`,
                      "aria-label": `ابحث عن قارئ`,
                      value: o,
                      onChange: (e) => s(e.target.value),
                    }),
                  ],
                }),
                jsxRuntime.jsxs(`button`, {
                  "aria-pressed": c,
                  onClick: () => l(!c),
                  children: [
                    jsxRuntime.jsx(IconHeart, {
                      size: 16,
                      fill: c ? `currentColor` : `none`,
                    }),
                    ` المفضلة`,
                  ],
                }),
              ],
            }),
            jsxRuntime.jsxs(`div`, {
              className: `voiceRows`,
              children: [
                !p.length &&
                  jsxRuntime.jsx(`p`, {
                    children:
                      c && !u.length
                        ? `اضغط على القلب بجوار القارئ لإضافته إلى المفضلة.`
                        : `لم نجد قارئًا بهذا الاسم.`,
                  }),
                p.map((n) => {
                  let i = u.includes(n),
                    a = n === reciter;
                  return jsxRuntime.jsxs(
                    `div`,
                    {
                      className: `readerItem`,
                      children: [
                        jsxRuntime.jsxs(`button`, {
                          className: `voiceOption`,
                          "data-reader": n,
                          "aria-pressed": a,
                          onClick: () => {
                            (setReciter(n), r(!1));
                          },
                          children: [
                            f(n),
                            jsxRuntime.jsx(`strong`, {
                              children: reciters[n][0],
                            }),
                            a &&
                              jsxRuntime.jsx(`span`, {
                                children: jsxRuntime.jsx(IconCheck, {
                                  size: 15,
                                }),
                              }),
                          ],
                        }),
                        jsxRuntime.jsx(`button`, {
                          className: `heartVoice`,
                          "aria-pressed": i,
                          "aria-label":
                            (i ? `إزالة ` : `إضافة `) +
                            reciters[n][0] +
                            (i ? ` من المفضلة` : ` إلى المفضلة`),
                          onClick: () =>
                            (function (e) {
                              let t = u.includes(e)
                                ? u.filter((t) => t !== e)
                                : [...u, e];
                              (d(t),
                                storage.setItem(
                                  `mushaf-favorites`,
                                  JSON.stringify(t),
                                ));
                            })(n),
                          children: jsxRuntime.jsx(IconHeart, {
                            fill: i ? `currentColor` : `none`,
                            size: 20,
                          }),
                        }),
                      ],
                    },
                    n,
                  );
                }),
              ],
            }),
          ],
        }),
    ],
  });
}
export { VoicePicker };

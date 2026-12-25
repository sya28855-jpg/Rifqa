import { si } from "../vendor/react.js";
import {
  React,
  IconBookOpenText,
  IconPalette,
  jsxRuntime,
} from "../vendor/icons.js";
import { Modal } from "./shared.js";
var up = si(),
  dp = [
    [
      [6],
      `#008144`,
      `#55df94`,
      `الغنّة`,
      `صوت يخرج من الخيشوم، ومقداره هنا حركتان، كما في النون والميم المشدّدتين.`,
    ],
    [
      [8],
      `#007da8`,
      `#68d5ff`,
      `القلقلة`,
      `إذا سكن أحد حروف «قطب جد» فبيّن صوته من غير إضافة حركة.`,
    ],
    [
      [7],
      `#573abe`,
      `#b7a0ff`,
      `التفخيم`,
      `انطق الحرف بامتلاء صوته، كما في الصاد والطاء.`,
    ],
    [[5], `#957000`, `#f3d355`, `المدّ الطبيعي`, `مدّ حرف المدّ حركتين.`],
    [
      [9],
      `#dc1656`,
      `#ff81bc`,
      `المدّ المتصل والمنفصل`,
      `إذا جاء الهمز بعد حرف المدّ في كلمة واحدة أو في بداية الكلمة التالية، فمدّه أربع أو خمس حركات من طريق الشاطبية.`,
    ],
    [
      [3],
      `#9e1210`,
      `#ff645f`,
      `المدّ اللازم`,
      `إذا جاء بعد حرف المدّ سكون أصلي أو شدّة فمدّه ست حركات.`,
    ],
    [
      [4],
      `#ba5200`,
      `#ffab62`,
      `المدّ العارض للسكون`,
      `عند الوقف بالسكون على الحرف بعد حرف المدّ، يجوز المدّ حركتين أو أربعًا أو ستًّا.`,
    ],
    [
      [1, 2, 15],
      `#80828a`,
      `#98a4aa`,
      `حروف لا تُنطق عند الوصل`,
      `تُكتب ولا تُلفظ مستقلة عند وصل الكلام، مثل همزة الوصل.`,
    ],
  ];
function Tajweed({ tajweed: tajweed, setTajweed: setTajweed }) {
  let [n, r] = React.useState(!1);
  return jsxRuntime.jsxs(jsxRuntime.Fragment, {
    children: [
      jsxRuntime.jsxs(`button`, {
        type: `button`,
        role: `switch`,
        "aria-checked": tajweed,
        onClick: () => setTajweed(!tajweed),
        children: [
          jsxRuntime.jsx(IconPalette, {}),
          `تلوين حروف التجويد`,
          jsxRuntime.jsx(`i`, {}),
        ],
      }),
      jsxRuntime.jsxs(`button`, {
        type: `button`,
        onClick: () => r(!0),
        "aria-haspopup": `dialog`,
        children: [jsxRuntime.jsx(IconBookOpenText, {}), `دليل أحكام التجويد`],
      }),
      n &&
        up.createPortal(
          jsxRuntime.jsxs(Modal, {
            cls: `ruleGuide`,
            title: `دليل أحكام التجويد`,
            close: () => r(!1),
            children: [
              jsxRuntime.jsx(`p`, {
                children: `تدلّ الألوان على طريقة نطق الحرف في رواية حفص عن عاصم.`,
              }),
              jsxRuntime.jsx(`dl`, {
                children: dp.map(([, e, t, n, r]) =>
                  jsxRuntime.jsxs(
                    `div`,
                    {
                      style: {
                        "--swatch": e,
                        "--night-swatch": t,
                      },
                      children: [
                        jsxRuntime.jsx(`dt`, {
                          children: n,
                        }),
                        jsxRuntime.jsx(`dd`, {
                          children: r,
                        }),
                      ],
                    },
                    n,
                  ),
                ),
              }),
              jsxRuntime.jsx(`small`, {
                children: `هذا الدليل للتذكير بألوان المصحف. يُؤخذ ضبط التلاوة بالمشافهة عن معلّم متقن.`,
              }),
            ],
          }),
          document.body,
        ),
    ],
  });
}
export { dp, Tajweed };

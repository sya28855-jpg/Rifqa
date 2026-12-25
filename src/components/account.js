import { CheckedField } from "./fields.js";
import { authError, Er, ei, ti } from "../services/account.js";
import { React, jsxRuntime } from "../vendor/icons.js";
import { Modal } from "./shared.js";
var sp = {
  login: `دخول`,
  signup: `إنشاء حساب`,
  resend: `إعادة إرسال التأكيد`,
  forgot: `إرسال رابط استعادة كلمة المرور`,
  reset: `حفظ كلمة المرور الجديدة`,
  code: `تأكيد الرمز`,
};
function AccountForm({ close: close, onAuth: onAuth, reset: reset }) {
  let [r, i] = React.useState(reset ? `reset` : `login`),
    [a, o] = React.useState(!1),
    [s, c] = React.useState(authError);
  function l(e, t = ``) {
    (i(e), c(t));
  }
  return jsxRuntime.jsx(Modal, {
    close: close,
    title: r === `login` ? `تسجيل الدخول` : sp[r],
    children: jsxRuntime.jsxs(`form`, {
      className: `stack`,
      onSubmit: async function (e) {
        if ((e.preventDefault(), a)) return;
        let n = new FormData(e.currentTarget),
          i = n.get(`email`)?.trim(),
          s = n.get(`password`);
        o(!0);
        try {
          let e = [`login`, `signup`].includes(r)
            ? await ei(r === `signup`, i, s, n.get(`name`)?.trim())
            : await Er(r, i, s, n.get(`token`));
          e
            ? onAuth(e)
            : r === `forgot`
              ? l(
                  `login`,
                  `إن كان البريد مسجلاً، افتح أحدث رسالة لاستعادة كلمة المرور.`,
                )
              : l(
                  `code`,
                  `راجع بريدك. افتح أحدث رابط مرة واحدة أو أدخل الرمز إن ظهر في الرسالة. إذا أكّدت بريدك مسبقًا اختر الدخول.`,
                );
        } catch (e) {
          c(e.message);
        } finally {
          o(!1);
        }
      },
      children: [
        [`login`, `signup`].includes(r) &&
          jsxRuntime.jsxs(jsxRuntime.Fragment, {
            children: [
              jsxRuntime.jsxs(`button`, {
                type: `button`,
                disabled: a,
                onClick: async function () {
                  o(!0);
                  try {
                    c(await ti());
                  } catch {
                    c(
                      `تعذّر الاتصال بخدمة Google. أعد المحاولة أو استخدم البريد وكلمة المرور.`,
                    );
                  } finally {
                    o(!1);
                  }
                },
                style: {
                  background: `transparent`,
                  color: `inherit`,
                  border: `1px solid currentColor`,
                  borderRadius: 14,
                  padding: 12,
                  display: `flex`,
                  alignItems: `center`,
                  justifyContent: `center`,
                  gap: 12,
                  font: `inherit`,
                },
                children: [
                  jsxRuntime.jsxs(`svg`, {
                    width: `22`,
                    height: `22`,
                    viewBox: `0 0 24 24`,
                    "aria-hidden": `true`,
                    children: [
                      jsxRuntime.jsx(`path`, {
                        fill: `#4285F4`,
                        d: `M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z`,
                      }),
                      jsxRuntime.jsx(`path`, {
                        fill: `#34A853`,
                        d: `M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84A11 11 0 0 0 12 23z`,
                      }),
                      jsxRuntime.jsx(`path`, {
                        fill: `#FBBC05`,
                        d: `M5.84 14.1a6.63 6.63 0 0 1 0-4.2V7.06H2.16a11 11 0 0 0 0 9.88z`,
                      }),
                      jsxRuntime.jsx(`path`, {
                        fill: `#EA4335`,
                        d: `M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.58 10.58 0 0 0 12 1a11 11 0 0 0-9.84 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37z`,
                      }),
                    ],
                  }),
                  `المتابعة مع Google`,
                ],
              }),
              jsxRuntime.jsx(`small`, {
                style: {
                  textAlign: `center`,
                },
                children: `أو باستخدام البريد الإلكتروني`,
              }),
            ],
          }),
        r === `signup` &&
          jsxRuntime.jsxs(`label`, {
            children: [
              `الاسم الظاهر لرفاقك`,
              jsxRuntime.jsx(CheckedField, {
                hint: "أدخل حرفين على الأقل.",
                name: `name`,
                required: !0,
                maxLength: 32,
                minLength: 2,
              }),
            ],
          }),
        r !== `reset` &&
          jsxRuntime.jsxs(
            `label`,
            {
              children: [
                `البريد الإلكتروني`,
                jsxRuntime.jsx(CheckedField, {
                  hint: "أدخل بريدًا إلكترونيًا صالحًا.",
                  dir: `ltr`,
                  name: `email`,
                  type: `email`,
                  required: !0,
                  autoComplete: `email`,
                }),
              ],
            },
            `email`,
          ),
        r === `code` &&
          jsxRuntime.jsxs(`label`, {
            children: [
              `رمز البريد`,
              jsxRuntime.jsx(CheckedField, {
                hint: "أدخل رمزًا من ٦ إلى ١٠ أرقام.",
                name: `token`,
                inputMode: `numeric`,
                pattern: `[0-9]{6,10}`,
                required: !0,
                autoComplete: `one-time-code`,
              }),
            ],
          }),
        [`login`, `signup`, `reset`].includes(r) &&
          jsxRuntime.jsxs(`label`, {
            children: [
              r === `reset` ? `كلمة المرور الجديدة` : `كلمة المرور`,
              jsxRuntime.jsx(CheckedField, {
                hint: "استخدم ٨ أحرف على الأقل.",
                dir: `ltr`,
                name: `password`,
                type: `password`,
                minLength: 8,
                required: !0,
                autoComplete:
                  r === `login` ? `current-password` : `new-password`,
              }),
            ],
          }),
        s &&
          jsxRuntime.jsx(`p`, {
            role: `status`,
            children: s,
          }),
        jsxRuntime.jsx(`button`, {
          className: `primary`,
          disabled: a,
          children: a ? `لحظة من فضلك…` : sp[r],
        }),
        r !== `reset` &&
          Object.keys(sp)
            .filter((e) => e !== r && e !== `reset`)
            .map((e) =>
              jsxRuntime.jsx(
                `button`,
                {
                  type: `button`,
                  disabled: a,
                  className: `link`,
                  onClick: () => l(e),
                  children:
                    {
                      login: `لديّ حساب`,
                      signup: `إنشاء حساب جديد`,
                      forgot: `نسيت كلمة المرور؟`,
                    }[e] || sp[e],
                },
                e,
              ),
            ),
      ],
    }),
  });
}
function UserEmail({ user: user }) {
  return jsxRuntime.jsx(`bdi`, {
    children: user.email,
  });
}
export { AccountForm, UserEmail };

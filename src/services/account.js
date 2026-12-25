import { V } from "../vendor/auth.js";
var pr = V,
  mr = new Map(),
  hr = !1,
  storage = {
    getItem(e) {
      if (mr.has(e)) return mr.get(e);
      try {
        return window.localStorage.getItem(e);
      } catch {
        return ((hr = !0), null);
      }
    },
    setItem(e, t) {
      try {
        (window.localStorage.setItem(e, t), mr.delete(e));
      } catch {
        ((hr = !0), mr.set(e, String(t)));
      }
    },
    read(e, t) {
      try {
        return JSON.parse(this.getItem(e)) ?? t;
      } catch {
        return t;
      }
    },
    get temporary() {
      return hr;
    },
  },
  supabaseUrl = `https://okwvlayihxyjantlzdlw.supabase.co`,
  _r = `sb_publishable_qu1b8tcL-JAvUyQriyP9LQ_KR2OqIOQ`,
  vr = `https://sya28855-jpg.github.io/Rifqa/`,
  authParams = new URLSearchParams(location.hash.slice(1)),
  br = authParams.has(`error`) || authParams.has(`error_code`),
  passwordRecovery =
    authParams.get(`type`) === `recovery` && authParams.has(`access_token`),
  authError =
    br && authParams.get(`error_code`) !== `otp_expired`
      ? `لم يكتمل تسجيل الدخول. حاول مرة أخرى أو استخدم البريد وكلمة المرور.`
      : br
        ? `رابط التأكيد غير صالح أو انتهت صلاحيته. جرّب الدخول أو اطلب رسالة جديدة.`
        : ``;
br && history.replaceState(null, ``, location.pathname);
var authClient = new pr({
  fetch: (e, t) =>
    fetch(e, {
      ...t,
      signal: AbortSignal.timeout(12e3),
    }),
  url: supabaseUrl + `/auth/v1`,
  headers: {
    apikey: _r,
  },
  storageKey: `rifqa-auth`,
  persistSession: !0,
  autoRefreshToken: !0,
  detectSessionInUrl: !0,
});
async function request(e, t = {}) {
  if (e === `logout` || e === `logout-all`) {
    let { error: t } = await authClient.signOut({
      scope: e === `logout` ? `local` : `global`,
    });
    if (t) throw t;
    return;
  }
  let {
    data: { session: n },
  } = await authClient.getSession();
  if (e === `me` && !n) return null;
  let r = {
    apikey: _r,
    "Content-Type": `application/json`,
  };
  n && (r.Authorization = `Bearer ` + n.access_token);
  let i = e === `library`,
    a = await fetch(
      supabaseUrl + `/rest/v1/rpc/` + (i ? `rifqa_library` : `rifqa_api`),
      {
        method: `POST`,
        headers: r,
        body: JSON.stringify({
          route: i ? void 0 : e,
          payload: t,
        }),
        signal: AbortSignal.timeout(12e3),
      },
    ),
    o = await a.json();
  if (i && a.status === 404 && !Object.keys(t).length)
    return {
      items: [],
      editor: !1,
    };
  if (!a.ok)
    throw Object.assign(
      Error(
        a.status === 404
          ? `يلزم تشغيل ملف إعداد المجتمع في Supabase`
          : a.status === 401
            ? `سجّل الدخول أولًا`
            : o.message || `تعذّر الاتصال`,
      ),
      {
        status: a.status,
      },
    );
  return (e === `me` && o && (o.email = n.user.email), o);
}
async function loadAccount() {
  return request(`me`, {
    progress: storage.read(`guest`, null),
  });
}
async function Er(e, t, n, r) {
  let { error: i } =
    e === `reset`
      ? await authClient.updateUser({
          password: n,
        })
      : e === `code`
        ? await authClient.verifyOtp({
            email: t,
            token: r,
            type: `email`,
          })
        : e === `forgot`
          ? await authClient.resetPasswordForEmail(t, {
              redirectTo: vr,
            })
          : await authClient.resend({
              type: `signup`,
              email: t,
              options: {
                emailRedirectTo: vr,
              },
            });
  if (i)
    throw Error(
      i.status === 429
        ? `انتظر قليلًا قبل طلب رسالة جديدة.`
        : e === `code`
          ? `الرمز غير صالح أو انتهت صلاحيته.`
          : i.message,
    );
  if (e === `reset` || e === `code`) return loadAccount();
}
async function ei(e, t, n, r) {
  let i = {
      email: t,
      password: n,
    },
    { error: a, data: o } = e
      ? await authClient.signUp({
          ...i,
          options: {
            data: {
              name: r,
            },
            emailRedirectTo: vr,
          },
        })
      : await authClient.signInWithPassword(i);
  if (a)
    throw Error(
      a.status === 429
        ? `انتظر قليلًا قبل المحاولة مجددًا.`
        : a.code === `email_not_confirmed`
          ? `أكّد بريدك أولًا.`
          : a.code === `invalid_credentials`
            ? `تحقق من البريد وكلمة المرور.`
            : a.message,
    );
  return o.session ? loadAccount() : null;
}
window.addEventListener(`storage`, (e) => {
  if (e.key === `rifqa-auth`)
    try {
      JSON.parse(e.oldValue)?.user?.id !== JSON.parse(e.newValue)?.user?.id &&
        location.reload();
    } catch {
      location.reload();
    }
});
async function ti() {
  let e = await fetch(supabaseUrl + `/auth/v1/settings`, {
    headers: {
      apikey: _r,
    },
    cache: `no-store`,
    signal: AbortSignal.timeout(1e4),
  });
  if (!e.ok) throw Error();
  if (!(await e.json()).external?.google)
    return `الدخول بحساب Google غير مفعّل حاليًا. يمكنك استخدام بريدك وكلمة المرور.`;
  let { data: t, error: n } = await authClient.signInWithOAuth({
    provider: `google`,
    options: {
      redirectTo: vr,
      queryParams: {
        prompt: `select_account`,
      },
      skipBrowserRedirect: !0,
    },
  });
  if (n) throw n;
  return (location.assign(t.url), ``);
}
export {
  storage,
  authParams,
  passwordRecovery,
  authError,
  authClient,
  request,
  loadAccount,
  Er,
  ei,
  ti,
};
var initialAccount = (async function () {
  try {
    let { error: e } = await authClient.initialize();
    if (e) throw e;
    let t = await loadAccount();
    if (passwordRecovery && !t) throw Error();
    return t;
  } catch {
    return (
      (authError = `تعذّر فتح الحساب. تحقق من الاتصال ثم سجّل الدخول أو اطلب رابطًا جديدًا.`),
      authParams.has(`access_token`) &&
        history.replaceState(null, ``, location.pathname),
      null
    );
  }
})();
export { initialAccount };

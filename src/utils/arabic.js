import { spellings, Cm, wm, Tm } from "../data/spellings.js";
function Em(e, t) {
  let n = [];
  for (let r of t.trim().split(/\s+/)) {
    let t = wm(r);
    if (!t) {
      n.length && (n.at(-1).label += ` ` + r);
      continue;
    }
    let i = new Set([t, spellings[e]?.[n.length]].filter(Boolean));
    (!n.length &&
      (e.endsWith(`:1`) || e === `42:2`) &&
      Cm[t] &&
      i.add(Cm[t].replaceAll(` `, ``)),
      n.push({
        label: r,
        aliases: i,
      }));
  }
  return n;
}
function eh(e, t, n, r = ``) {
  let i = Tm(t).slice(0, 500),
    a = i.map(wm);
  function o(e) {
    let t = e.split(` `).map(wm);
    t.every((e, t) => e === a[t] || (!n && t >= a.length)) &&
      (i.splice(0, t.length), a.splice(0, t.length));
  }
  (o(`أعوذ بالله من الشيطان الرجيم`),
    r.endsWith(`:1`) &&
      r !== `1:1` &&
      r !== `9:1` &&
      o(`بسم الله الرحمن الرحيم`));
  let s = e.length,
    c = a.length;
  if (!c) return null;
  let l = Array.from(
      {
        length: s + 1,
      },
      () => new Uint16Array(c + 1),
    ),
    u = Array.from(
      {
        length: s + 1,
      },
      () => new Int8Array(c + 1),
    );
  for (let e = 1; e <= c; e++) ((l[0][e] = e), (u[0][e] = -2));
  for (let t = 1; t <= s; t++) {
    ((l[t][0] = t), (u[t][0] = -1));
    for (let n = 1; n <= c; n++) {
      let r = l[t - 1][n - 1] + 1,
        i = 0;
      (l[t - 1][n] + 1 < r && ((r = l[t - 1][n] + 1), (i = -1)),
        l[t][n - 1] + 1 < r && ((r = l[t][n - 1] + 1), (i = -2)));
      let o = ``;
      for (let s = 1; s <= Math.min(5, n); s++)
        ((o = a[n - s] + o),
          e[t - 1].aliases.has(o) &&
            l[t - 1][n - s] <= r &&
            ((r = l[t - 1][n - s]), (i = s)));
      ((l[t][n] = r), (u[t][n] = i));
    }
  }
  let d = s,
    f = c;
  if (!n) for (let e = s - 1; e >= 0; e--) l[e][c] < l[d][c] && (d = e);
  let p = Array(s).fill(`pending`),
    m = [];
  for (; d || f;) {
    let t = u[d][f];
    if (t === -2) {
      m.push({
        kind: `extra`,
        heard: i[--f],
        after: d,
      });
      continue;
    }
    let n = --d;
    if (t > 0) {
      ((p[n] = `match`), (f -= t));
      continue;
    }
    let r = t === -1 ? `missing` : `different`;
    ((p[n] = r),
      m.push({
        kind: r,
        pos: n,
        expected: e[n].label,
        heard: t === 0 ? i[--f] : ``,
      }));
  }
  return {
    states: p,
    issues: m.reverse(),
    matches: p.filter((e) => e === `match`).length,
  };
}
function th(e, t) {
  let n = Tm(t).map(wm),
    r = 0,
    i = (e) => {
      let t = e.split(` `).map(wm);
      r >= n.length ||
        !t.every((e, t) => r + t >= n.length || n[r + t] === e) ||
        (r = Math.min(n.length, r + t.length));
    };
  i(`أعوذ بالله من الشيطان الرجيم`);
  for (let [t, a] of e.entries()) {
    a.a === 1 && a.s !== 1 && a.s !== 9 && i(`بسم الله الرحمن الرحيم`);
    let e = {
        completed: t,
        matched: 0,
        mismatch: !1,
      },
      o = !1;
    for (let i = r; i < n.length; i++) {
      let s = i,
        c = 0;
      for (let { aliases: e } of a.words) {
        let t = ``,
          r = s;
        for (; r < n.length && r - s < 5 && ((t += n[r++]), !e.has(t)););
        if (!e.has(t)) break;
        (c++, (s = r));
      }
      if (c === a.words.length) {
        ((r = s), (o = !0));
        break;
      }
      (i === r || (c && s === n.length)) &&
        (e = {
          completed: t,
          matched: c,
          mismatch: s < n.length,
        });
    }
    if (!o) return e;
  }
  return {
    completed: e.length,
    matched: 0,
    mismatch: !1,
  };
}
export { Em, eh, th };

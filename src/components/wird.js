import {
  React,
  IconCheck,
  IconChevronDown,
  jsxRuntime,
} from "../vendor/icons.js";
import { arabicNumber } from "../utils/format.js";
function WirdRibbon({ chapter: chapter, configure: configure }) {
  return jsxRuntime.jsx(`div`, {
    className: `wirdRibbon`,
    children: jsxRuntime.jsxs(`button`, {
      className: `wirdName`,
      "aria-label": `تغيير سورة الورد، سورة ` + chapter.name,
      onClick: configure,
      children: [
        jsxRuntime.jsxs(`svg`, {
          viewBox: `0 0 270 62`,
          preserveAspectRatio: `none`,
          "aria-hidden": `true`,
          children: [
            jsxRuntime.jsx(`path`, {
              d: `M1 31Q21 25 23 14Q35 16 42 4H228Q235 16 247 14Q249 25 269 31Q249 37 247 48Q235 46 228 58H42Q35 46 23 48Q21 37 1 31Z`,
              strokeWidth: `2`,
            }),
            jsxRuntime.jsx(`path`, {
              d: `M13 31Q25 25 26 18Q36 19 44 8H226Q234 19 244 18Q245 25 257 31Q245 37 244 44Q234 43 226 54H44Q36 43 26 44Q25 37 13 31Z`,
              strokeWidth: `1`,
            }),
          ],
        }),
        jsxRuntime.jsxs(`span`, {
          children: [`سُورَةُ `, chapter.name],
        }),
        jsxRuntime.jsx(IconChevronDown, {
          size: 15,
        }),
      ],
    }),
  });
}
function WirdProgress({
  s: surahNumber,
  from: from,
  to: to,
  marks: marks,
  index: index,
  choose: choose,
}) {
  let o = Array.from(
      {
        length: to - from + 1,
      },
      (e, n) => from + n,
    ),
    s = (t) => marks[surahNumber + `:` + t],
    c = o.filter(s).length,
    l = React.useRef(null);
  return (
    React.useEffect(() => {
      let e = l.current,
        t = e.querySelector(`[aria-current=true]`);
      if (!t || e.scrollWidth <= e.clientWidth) return;
      let n = e.getBoundingClientRect(),
        r = t.getBoundingClientRect();
      (r.left < n.left || r.right > n.right) &&
        e.scrollBy({
          left: r.left - n.left + (r.width - n.width) / 2,
        });
    }, [index]),
    jsxRuntime.jsxs(`div`, {
      className: `wirdProgress`,
      children: [
        jsxRuntime.jsxs(`div`, {
          className: `row between`,
          children: [
            jsxRuntime.jsx(`span`, {
              children:
                c === o.length
                  ? jsxRuntime.jsxs(jsxRuntime.Fragment, {
                      children: [
                        jsxRuntime.jsx(IconCheck, {
                          size: 16,
                        }),
                        ` أتممت حفظ الوِرد`,
                      ],
                    })
                  : `المحفوظ من الوِرد`,
            }),
            jsxRuntime.jsxs(`b`, {
              children: [arabicNumber(c), ` من `, arabicNumber(o.length)],
            }),
          ],
        }),
        jsxRuntime.jsx(`div`, {
          className: `verseTrack`,
          ref: l,
          role: `group`,
          "aria-label": `الانتقال بين آيات الورد`,
          children: o.map((e) =>
            jsxRuntime.jsx(
              `button`,
              {
                className: s(e) ? `done` : ``,
                "aria-current": index === e,
                onClick: () => choose(e),
                "aria-label":
                  `اختيار الآية ` + arabicNumber(e) + (s(e) ? `، محفوظة` : ``),
                children: arabicNumber(e),
              },
              e,
            ),
          ),
        }),
      ],
    })
  );
}
export { WirdRibbon, WirdProgress };

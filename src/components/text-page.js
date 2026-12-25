import { React, jsxRuntime as ui } from "../vendor/icons.js";
import { arabicNumber } from "../utils/format.js";

// Full verses, sourced from the same book as the typeset page.
export function TextPage({
  book,
  chapters,
  start,
  end,
  index,
  retry,
  playing,
  select,
  concealed,
  reveal,
  hold,
  move,
  cancel,
  release,
  wasCancelled,
  neighbor,
}) {
  const selected = React.useRef(null);
  React.useEffect(() => {
    selected.current?.scrollIntoView({
      block: "nearest",
      behavior: "instant",
    });
  }, [index]);
  const rows = [];
  for (let number = start; number <= end; number++) {
    const { s, a, text } = book.verses[number];
    if (number === start || s !== book.verses[number - 1].s) {
      rows.push(
        ui.jsx(
          "h2",
          { children: "سورة " + chapters[s - 1].name },
          "chapter-" + s,
        ),
      );
    }
    const hidden = concealed(number);
    function open() {
      if (playing) select(number, false, true);
      else if (hidden) reveal(number);
      else select(number, false);
    }
    rows.push(
      ui.jsx(
        "button",
        {
          ref: !neighbor && number === index ? selected : null,
          id: neighbor ? undefined : "ayah-" + number,
          className: "plainVerse",
          "aria-pressed": !neighbor && number === index,
          onPointerDown: (event) => hold(event, open),
          onPointerMove: move,
          onPointerCancel: cancel,
          onPointerLeave: (event) => {
            if (event.buttons) cancel();
          },
          onPointerUp: release,
          onContextMenu: (event) => event.preventDefault(),
          onClick: (event) => {
            if (event.detail === 0) open();
            else if (!playing && !wasCancelled()) open();
          },
          children: hidden
            ? "كشف الآية " + arabicNumber(a)
            : text + " ﴿" + arabicNumber(a) + "﴾",
        },
        number,
      ),
    );
  }
  return ui.jsxs("section", {
    className: "plainPage",
    children: [
      ui.jsx("button", {
        className: "retry",
        onClick: retry,
        children: "تعذّر تحميل خط المصحف · إعادة المحاولة",
      }),
      ...rows,
    ],
  });
}

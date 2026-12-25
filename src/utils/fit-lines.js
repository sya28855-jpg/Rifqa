// Keep the page's original line breaks. Measure the inner glyph runs before
// applying scale, reserving physical target space for the shortest fragments.
export function fitLines(sheet) {
  const available = sheet.getBoundingClientRect().width - 3;
  if (available <= 0) return;
  const lines = Array.from(sheet.querySelectorAll(".ink"), (line) => {
    const style = getComputedStyle(line);
    const em = parseFloat(style.fontSize);
    const height = line.parentElement.getBoundingClientRect().height;
    const widths = Array.from(
      line.children,
      (run) => run.firstElementChild?.offsetWidth || run.offsetWidth,
    );
    const gap =
      (parseFloat(style.columnGap) || 0) * Math.max(widths.length - 1, 0);
    const scaleY = Math.min(1, height / (em * 1.94));
    const total = (scale) =>
      widths.reduce((sum, w) => sum + Math.max(44.1, w * scale), gap * scale);
    let low = 0,
      high = 1.12;
    if (total(high) < available) low = scaleY;
    else
      for (let i = 0; i < 14; i++) {
        const mid = (high + low) / 2;
        if (total(mid) <= available) low = mid;
        else high = mid;
      }
    return {
      line,
      scaleX: low || scaleY,
      scaleY,
    };
  });
  for (const { line, scaleX, scaleY } of lines) {
    line.style.setProperty("--tap-height", 44.1 / scaleY + "px");
    line.style.setProperty("--tap-width", 44.1 / scaleX + "px");
    line.style.transform = "scale(" + scaleX + "," + scaleY + ")";
  }
}

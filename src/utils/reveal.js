import { React } from "../vendor/icons.js";

// Progressive enhancement. Content stays visible without JS animation support.
export function useReveals(route) {
  React.useEffect(() => {
    const root = document.querySelector("main.container");
    if (
      !root ||
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const selector =
      ".columns .card, .library .grid > button, .roomGrid .card, .film, .quizZone .card";
    const seen = new WeakSet();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!target.matches(":focus-within")) target.classList.add("enterView");
      }
    });
    function watch(el) {
      if (seen.has(el)) return;
      seen.add(el);
      if (el.getBoundingClientRect().top >= innerHeight) observer.observe(el);
    }
    root.querySelectorAll(selector).forEach(watch);
    const updates = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(selector)) watch(node);
          node.querySelectorAll(selector).forEach(watch);
        }
    });
    updates.observe(root, {
      childList: true,
      subtree: true,
    });
    return () => {
      updates.disconnect();
      observer.disconnect();
    };
  }, [route]);
}

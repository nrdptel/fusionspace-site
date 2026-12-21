// Runs inside a page whose notice script (`notice.js`, `window.FSNotice`) has just drawn the
// notice strip for a day, and returns what is wrong with it as { kind: "notice", what, detail }
// problems: not a labeled region, a close button with no name, or the strip over the header or
// over the text under it. measure.js, run on the same layout, finds anything it cuts or crowds.
(() => {
  const problems = [];
  const strip = document.getElementById("fs-notice");
  if (!strip) return problems;
  const say = (what, detail) => problems.push({ kind: "notice", what, detail });
  const region = strip.tagName === "ASIDE" || strip.getAttribute("role") === "region";
  if (!region || !(strip.getAttribute("aria-label") || "").trim()) {
    say("#fs-notice", "the strip isn't a labeled region (an aside with an aria-label)");
  }
  for (const button of strip.querySelectorAll("button")) {
    if (!(button.getAttribute("aria-label") || button.textContent).trim()) say("#fs-notice button", "its close button has no name");
  }
  const box = strip.getBoundingClientRect();
  const meets = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
  const header = document.querySelector("header");
  if (header && meets(box, header.getBoundingClientRect())) say("#fs-notice", "the strip is drawn over the header");
  const text = [...document.querySelectorAll("main h1, main h2, main p, main li")].find((el) => el.getBoundingClientRect().height > 0);
  if (text && meets(box, text.getBoundingClientRect())) say("#fs-notice", `the strip is drawn over the text under it (${text.tagName.toLowerCase()})`);
  return problems;
})()

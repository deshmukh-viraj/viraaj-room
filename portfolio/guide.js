// Quick guide for first-time visitors (Driver.js, MIT, in vendor/).
// A small "New here?" pill appears after a few seconds; clicking it walks through the page in 3-4 steps.
// Nothing is saved on the visitor's device: closing the pill hides it until the next visit.
// Add ?tour to a link to start the guide straight away.
(() => {
  if (window.top !== window || !window.driver || !window.driver.js) return;
  const track = (v) => window.kwTrack && window.kwTrack("guide", v);
  const shown = (sel) => { const e = document.querySelector(sel); return e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" ? e : null; };
  const jump = (hash) => { const a = document.querySelector(`[data-jump][href="${hash}"]`); if (a) a.click(); };

  function steps() {
    const start = shown('.nav a[href="#start"]') ? '.nav a[href="#start"]' : '.hero .actions a[href="#start"]';
    const list = [
      { popover: { title: "Hi, I'm Viraaj", description: "AI agents, retrieval and machine learning. Here's the quickest way through this page." } },
      { element: start, popover: { title: "Start here", description: "The pieces I'd show first. Each one opens right here, no new tabs.", side: "bottom" } },
      { element: '.nav a[href="#index"]', popover: { title: "All the work", description: "Selected projects, grouped by topic. Open any row.", side: "bottom" } },
      { element: ".nav .btn[data-mail]", popover: { title: "Say hello", description: "Like something? Connect with me on LinkedIn.", side: "bottom" } },
    ];
    return list.filter((s) => !s.element || shown(s.element));
  }

  function run() {
    pill.remove();
    track("start");
    const list = steps();
    const last = list.length - 1;
    list[last].popover.doneBtnText = "Show me the work";
    list[last].popover.onNextClick = () => { track("done"); d.destroy(); jump("#start"); };
    const d = window.driver.js.driver({
      steps: list, showProgress: true, progressText: "{{current}} of {{total}}",
      nextBtnText: "Next", prevBtnText: "Back", popoverClass: "kw-guide", stagePadding: 6, overlayOpacity: 0.55,
      onHighlightStarted: (el, step, { state }) => { if (state.activeIndex) track("step " + (state.activeIndex + 1)); },
      onDestroyStarted: () => { if (!d.isLastStep()) track("closed at " + ((d.getActiveIndex() ?? 0) + 1)); d.destroy(); },
    });
    d.drive();
  }

  const pill = document.createElement("div");
  pill.className = "kw-pill";
  pill.innerHTML = '<button type="button" class="go">New here? Take the 20-second tour <span aria-hidden="true">→</span></button><button type="button" class="x" aria-label="Hide">×</button>';
  pill.querySelector(".go").onclick = run;
  pill.querySelector(".x").onclick = () => { pill.remove(); track("pill hidden"); };

  if (/[?&]tour\b/.test(location.search)) return setTimeout(run, 1200);
  setTimeout(() => { if (!document.querySelector("dialog[open]")) document.body.append(pill); }, 6000);
})();

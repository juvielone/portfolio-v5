"use client";

import { useEffect } from "react";
import { useAnimate, type AnimationPlaybackControls } from "framer-motion";

// Plays once per browser session. The inline script in layout.tsx sets
// html[data-intro="play"] before first paint; globals.css does the gating.
// Entrance mirrors the original site: the J's two parts spin in from opposite
// sides while "uvie" springs up; then the letters drop and the J glides home.
const EASE = [0.22, 1, 0.36, 1] as const;
const SPIN = { transformBox: "fill-box", transformOrigin: "center" } as const;

const J_TOP =
  "M140.953 2.04527C135.771 5.44631 126.11 15.1859 122.172 21.0609C115.136 31.4932 109.724 47.0296 109.724 56.8474V61.4046H146.052V30.9515C146.052 14.1807 145.745 0.269231 145.36 0.034855C145.047 -0.19431 143.037 0.732772 140.953 2.04527Z";
const J_HOOK =
  "M0.510654 71.9201C-0.338305 72.769 -0.109138 79.0295 1.05232 85.4461C3.6044 99.743 11.1773 113.733 21.844 123.779C34.8284 136.071 48.0471 142.102 66.1304 144.186C82.9846 146.04 102.844 140.399 116.448 129.967C121.781 125.868 130.13 117.134 133.688 112.035C141.183 101.212 146.13 84.2847 145.36 72.3836C145.281 71.6857 141.183 71.4565 127.578 71.4565H109.88L109.11 76.8628C106.787 92.3211 94.344 105.076 78.8075 107.858C58.8648 111.337 38.6148 96.4982 36.4534 76.7118L35.9117 71.842L18.4429 71.6076C8.85961 71.5295 0.817945 71.6857 0.510654 71.9201Z";
const UVIE = [
  "M201.361 121.012C216.106 121.012 225.747 111.496 225.747 98.3037V64.1943H212.799V97.361C212.799 104.142 208.674 109.288 201.361 109.288C193.887 109.288 189.846 104.101 189.846 97.361V64.1943H176.934V98.3037C176.934 112.314 187.554 121.012 201.361 121.012Z",
  "M270.462 119.747L293.499 64.1528H279.817L264.744 102.715L264.541 102.757L249.468 64.1528H235.822L258.822 119.747H270.462Z",
  "M317.38 119.746V64.1943H304.432V119.746H317.38Z",
  "M373.169 119.746V108.226H346.575V96.9548H369.081V86.1683H346.575V75.6735H372.799V64.1943H333.627V119.746H373.169Z",
];

export default function IntroLoader() {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;

    let cancelled = false;
    let running: AnimationPlaybackControls[] = [];
    const run = (...c: AnimationPlaybackControls[]) => {
      running = c;
      return Promise.all(c);
    };

    const reveal = () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      if (root.dataset.intro !== "play") return;
      root.dataset.intro = "reveal";
      window.setTimeout(() => delete root.dataset.intro, 700);
    };
    function skip() {
      cancelled = true;
      running.forEach((c) => c.stop());
      reveal();
    }

    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    (async () => {
      await run(
        animate("[data-logo]", { opacity: [0, 1], scale: [0.5, 1] }, { duration: 0.6, ease: [0.6, 0.01, 0.05, 0.95] }),
        animate("[data-j-top]", { opacity: [0, 1], scale: [0.5, 1], rotate: [-200, 0] }, { delay: 0.2, duration: 0.6 }),
        animate("[data-j-hook]", { opacity: [0, 1], rotate: [200, 0] }, { delay: 0.2, duration: 0.4 }),
        animate("[data-uvie]", { opacity: [0, 1], y: [window.innerHeight, 0] }, { type: "spring", duration: 1, bounce: 0.25 }),
      );
      if (cancelled) return;
      await new Promise((r) => window.setTimeout(r, 250));
      if (cancelled) return;

      await run(animate("[data-uvie]", { opacity: 0, y: 24 }, { duration: 0.3, ease: "easeIn" }));
      if (cancelled) return;

      const target = document.querySelector("[data-intro-target] svg");
      const logo = scope.current?.querySelector<HTMLElement>("[data-logo]");
      const j = scope.current?.querySelector("[data-j]");
      if (target && logo && j) {
        const t = target.getBoundingClientRect();
        const s = j.getBoundingClientRect();
        const scale = t.width / s.width;
        const l = logo.getBoundingClientRect();
        // Logo scales from its top-left; place the J's corner on the target's.
        await run(
          animate(
            logo,
            {
              x: t.left - l.left - (s.left - l.left) * scale,
              y: t.top - l.top - (s.top - l.top) * scale,
              scale,
            },
            { duration: 0.7, ease: EASE },
          ),
        );
      }
      if (!cancelled) reveal();
    })();

    return () => {
      cancelled = true;
      running.forEach((c) => c.stop());
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [animate, scope]);

  return (
    <div ref={scope} aria-hidden="true" className="intro-overlay fixed inset-0 z-[100] bg-background">
      <div className="grid h-full place-items-center">
        <div
          data-logo
          className="intro-mark w-[clamp(15rem,48vw,28rem)]"
          style={{ opacity: 0, transformOrigin: "0 0" }}
        >
          <svg viewBox="0 0 374 145" fill="currentColor" className="block w-full overflow-visible">
            <g data-j className="text-primary">
              <path data-j-top d={J_TOP} style={{ ...SPIN, opacity: 0 }} />
              <path data-j-hook d={J_HOOK} style={{ ...SPIN, opacity: 0 }} />
            </g>
            <g data-uvie className="text-foreground" style={{ opacity: 0 }}>
              {UVIE.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

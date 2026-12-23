import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

let played = false; // once per page load, not every time you come back to Home
const INTRO_SECONDS = 4;
export const introPlayed = () => played;
const FLAME = "M60 8C66 38 100 52 100 92a40 40 0 0 1-80 0c0-20 11-31 19-41 1 14 7 20 14 22C47 48 52 28 60 8Z";

export default function Intro({ name, onDone }) {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(!played);
  const close = () => { played = true; setShow(false); onDone(); };
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(close, reduced ? 600 : INTRO_SECONDS * 1000);
    document.body.style.overflow = "hidden";
    return () => { clearTimeout(t); document.body.style.overflow = ""; };
  }, [show, reduced]);
  let n = 0;
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" className="fixed inset-0 z-[100] overflow-hidden" exit={{ opacity: 1, transition: { duration: 1.1 } }}>
          {["left-0", "right-0"].map((side, i) => (
            <motion.div key={side} className={`absolute inset-y-0 ${side} w-[50.5%] bg-night`} exit={{ x: i ? "100%" : "-100%", transition: { duration: 1, delay: 0.1, ease: [0.76, 0, 0.24, 1] } }} />
          ))}
          <motion.div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-night-fg" exit={{ opacity: 0, scale: 1.25, transition: { duration: 0.35 } }}>
            <motion.div aria-hidden="true" className="absolute -bottom-1/3 h-2/3 w-full rounded-full blur-3xl" style={{ background: "radial-gradient(closest-side, #e8661a, transparent)" }} animate={{ opacity: [0, 0.7, 0.45, 0.8], scale: [0.6, 1.1, 1, 1.15] }} transition={{ duration: INTRO_SECONDS }} />
            {!reduced && Array.from({ length: 40 }, (_, i) => <span key={i} aria-hidden="true" className="spice" style={{ left: `${(i * 53) % 100}%`, width: 2 + (i % 4) * 2, height: 2 + (i % 4) * 2, animationDuration: `${2 + (i % 5) * 0.5}s`, animationDelay: `${(i % 10) * 0.2}s` }} />)}
            <svg viewBox="0 0 120 140" className="relative w-24 md:w-32" aria-hidden="true">
              <motion.path d={FLAME} stroke="#f4b042" strokeWidth="3" initial={{ pathLength: 0, fill: "rgba(232,102,26,0)" }} animate={{ pathLength: 1, fill: "rgba(232,102,26,1)" }} transition={{ pathLength: { duration: 1.2 }, fill: { delay: 0.9, duration: 0.5 } }} />
              <motion.path d={FLAME} fill="#f4b042" style={{ originX: 0.5, originY: 1 }} initial={{ scale: 0 }} animate={{ scale: [0, 0.55, 0.45, 0.58, 0.48] }} transition={{ delay: 1, duration: 2.5 }} />
            </svg>
            <h2 className="relative mt-4 text-5xl md:text-8xl font-bold" aria-label={name} style={{ color: "#fbf5ea", perspective: 600 }}>
              {name.split(" ").map((word, w) => (
                <span key={w} className="inline-block whitespace-nowrap mx-3" aria-hidden="true">
                  {[...word].map((ch) => <motion.span key={n} className="inline-block" initial={{ opacity: 0, y: 70, rotateX: -90, color: "#f2a33c" }} animate={{ opacity: 1, y: 0, rotateX: 0, color: "#fbf5ea" }} transition={{ delay: 1 + n++ * 0.08, type: "spring", damping: 12, color: { delay: 2.4, duration: 0.8 } }}>{ch}</motion.span>)}
                </span>
              ))}
            </h2>
            <motion.div className="relative h-0.5 w-64 bg-pop my-5" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 2.2, duration: 0.7 }} />
            <motion.p className="relative text-lg md:text-2xl" initial={{ opacity: 0, letterSpacing: "0.5em" }} animate={{ opacity: 1, letterSpacing: "0.08em" }} transition={{ delay: 2.5, duration: 0.9 }}>Fire. Smoke. Flavour.</motion.p>
            <button onClick={close} className="absolute bottom-8 right-8 border border-night-fg/50 rounded-full px-5 py-2 text-sm">Skip intro</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useState } from "react";
import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const statements = [
  "You've tried ChatGPT a few times, got mixed results, and went back to your usual process",
  "Your company bought AI licenses months ago. Your actual workflow hasn't changed.",
  "You're not sure which of your daily tasks AI could genuinely help with",
  "When colleagues talk about AI workflows, you nod along but don't ask questions",
  "You suspect you're using about 10% of what your tools can actually do",
];

const HonestMirror = () => {
  const [checked, setChecked] = useState<boolean[]>(new Array(5).fill(false));
  const { ref, isInView } = useScrollReveal();
  const checkedCount = checked.filter(Boolean).length;

  const toggle = (i: number) => {
    setChecked((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  };

  return (
    <section className="px-5 md:px-10 py-[100px] border-t border-border" style={{ background: 'linear-gradient(to bottom, hsl(var(--background)), hsl(var(--surface)))' }}>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-[720px] mx-auto"
      >
        <p className="font-mono-label text-xs tracking-[3px] uppercase text-red-accent mb-4">
          HONEST CHECK-IN
        </p>
        <h2 className="font-serif-display text-cream leading-tight mb-2" style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}>
          Does any of this sound familiar?
        </h2>
        <p className="text-muted text-sm mb-10">Tick the ones that are true for you right now.</p>

        <div className="space-y-3 max-w-[620px]">
          {statements.map((s, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
              onClick={() => toggle(i)}
              className={`w-full text-left flex items-start gap-4 p-4 border transition-all ${
                checked[i]
                  ? "border-red-accent/40 bg-red-accent/5"
                  : "border-border bg-transparent hover:border-muted/30"
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 flex-shrink-0 border flex items-center justify-center transition-all ${
                  checked[i]
                    ? "bg-red-accent border-red-accent"
                    : "border-muted/40"
                }`}
              >
                {checked[i] && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="square" />
                  </svg>
                )}
              </span>
              <span className={`text-sm leading-relaxed transition-colors ${checked[i] ? "text-cream" : "text-muted"}`}>
                {s}
              </span>
            </motion.button>
          ))}
        </div>

        {checkedCount >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8 border-l-[3px] border-l-red-accent bg-red-accent/5 p-5 max-w-[620px]"
          >
            <p className="text-cream text-sm leading-relaxed">
              <span className="font-semibold">{checkedCount === 5 ? "All five" : `${checkedCount} of these`}</span> — that's completely normal. Most professionals we work with start here. The difference is that now there's a structured way to close the gap instead of figuring it out alone.
            </p>
          </motion.div>
        )}
      </motion.div>
    </section>
  );
};

export default HonestMirror;

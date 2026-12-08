import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useIsMobile } from "@/hooks/use-mobile";

const steps = [
  { num: "01", eyebrow: "CURRENT STATE", title: "We analyse your current workflow", desc: "Your tasks, your tools, your actual process. We identify which features you're not using and where AI can genuinely save time — not in theory, but for the work you already do." },
  { num: "02", eyebrow: "CLARITY", title: "You see exactly where you stand", desc: "A personalised readiness score benchmarked against professionals in similar roles. Not a grade. A map of where the gaps are and which ones are worth closing first." },
  { num: "03", eyebrow: "PRACTICE", title: "You practise with your real work", desc: "Workshops built around your actual deliverables — the report you produce every Friday, the brief you write every week. You leave with 2–3 specific workflow changes you can use immediately." },
  { num: "04", eyebrow: "EMBEDDED CHANGE", title: "It becomes how you work", desc: "Short weekly prompts in the tools you already use. A check-in at week six to see what stuck. Peer group of professionals in similar roles navigating the same transition." },
];

const Connector = () => (
  <div className="hidden lg:flex items-center justify-center self-stretch py-16">
    <div className="flex flex-col items-center gap-1">
      <div className="w-px h-8 bg-border" />
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-muted opacity-40">
        <path d="M6 0L6 9M6 9L2 5M6 9L10 5" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  </div>
);

const HorizontalConnector = () => (
  <div className="hidden lg:flex items-center justify-center -mx-1">
    <div className="flex items-center gap-1">
      <div className="h-px w-6 bg-border" />
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="text-muted opacity-40 flex-shrink-0">
        <path d="M0 5H8M8 5L5 2M8 5L5 8" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  </div>
);

const ProcessSteps = () => {
  const { ref, isInView } = useScrollReveal();

  return (
    <section id="how" className="bg-surface px-5 md:px-10 py-[100px] border-t border-border">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
      >
        {/* Header */}
        <div className="max-w-[920px] mx-auto mb-14">
          <p className="font-mono-label text-xs tracking-[3px] uppercase text-green-accent mb-4">
            WHAT ACTUALLY HAPPENS
          </p>
          <h2 className="font-serif-display text-cream leading-tight mb-5" style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}>
            We start with how you work today.
          </h2>
          <p className="text-muted text-[15px] leading-relaxed max-w-[680px]">
            Not with generic training. Not with abstract AI theory. We look at your real work, find the gaps, and help you change a few specific parts of your workflow that actually matter.
          </p>
        </div>

        {/* Cards journey */}
        <div className="max-w-[920px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] gap-4 lg:gap-0 items-stretch">
          {steps.map((step, i) => (
            <>
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 + i * 0.12, duration: 0.5 }}
                className="border border-border bg-background/40 p-6 md:p-7 flex flex-col group hover:border-muted/40 transition-colors duration-300"
              >
                {/* Step number */}
                <span className="font-mono-label text-[32px] font-bold text-green-accent/20 leading-none mb-5">
                  {step.num}
                </span>

                {/* Eyebrow */}
                <span className="font-mono-label text-[10px] tracking-[2.5px] uppercase text-gold-accent mb-3">
                  {step.eyebrow}
                </span>

                {/* Title */}
                <h3 className="text-cream font-semibold text-[16px] leading-snug mb-3">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="text-muted text-[13px] leading-relaxed mt-auto">
                  {step.desc}
                </p>
              </motion.div>

              {i < steps.length - 1 && <HorizontalConnector key={`conn-${i}`} />}
            </>
          ))}
        </div>

        {/* Summary note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-12 border-l-2 border-l-gold-accent/40 pl-5 max-w-[720px] mx-auto"
        >
          <p className="text-muted text-[14px] leading-relaxed italic">
            The point is not to make you "good at AI." The point is to make a few parts of your existing work meaningfully easier, faster, and more consistent.
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default ProcessSteps;

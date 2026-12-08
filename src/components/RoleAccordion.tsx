import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const roles = [
  { title: "Finance & Accounting", now: "You build the same reports weekly. Formatting takes longer than analysis. Your BI tool has features nobody on the team has explored. Reconciliation is still mostly manual copy-paste between spreadsheets." },
  { title: "Marketing & Comms", now: "Every brief starts from a blank page. Campaign reporting is assembled manually from three platforms. You've tried AI for copy but the output needed so much editing it wasn't worth it." },
  { title: "Legal & Compliance", now: "Contract review is sequential — one clause at a time. Research means opening twelve tabs. You know AI could help but you're unsure about confidentiality and accuracy." },
  { title: "Operations & Supply Chain", now: "Status updates are gathered from five people via email every Monday. Documentation is always out of date. Demand planning relies on the same spreadsheet template from three years ago." },
  { title: "HR & People", now: "Job descriptions are written from scratch each time. Screening is keyword-based. Onboarding packs take hours to assemble. Policy updates require manually checking twenty documents." },
  { title: "Consulting & Advisory", now: "Proposals take two full days. Market research means reading reports and summarising by hand. Your clients are starting to ask how you use AI — and you don't have a good answer." },
];

const RoleAccordion = () => {
  const [open, setOpen] = useState<number | null>(null);
  const { ref, isInView } = useScrollReveal();

  return (
    <section className="px-5 md:px-10 py-[100px] border-t border-border">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-[720px] mx-auto"
      >
        <p className="font-mono-label text-xs tracking-[3px] uppercase text-muted mb-4">
          RECOGNISE YOUR CURRENT WORKFLOW
        </p>
        <h2 className="font-serif-display text-cream leading-tight mb-3" style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}>
          Find your role. See if this sounds like your week.
        </h2>
        <p className="text-muted text-[15px] leading-relaxed mb-10">
          These aren't hypothetical scenarios. They're what professionals in these roles describe to us in every conversation.
        </p>

        <div className="space-y-1">
          {roles.map((role, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.5 }}
                className={`border transition-colors ${
                  isOpen ? "border-gold-accent/40 bg-gold-accent/5" : "border-border"
                }`}
                style={{ marginTop: i > 0 ? "-1px" : 0 }}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className={`font-body font-semibold text-sm transition-colors ${isOpen ? "text-cream" : "text-muted"}`}>
                    {role.title}
                  </span>
                  <span
                    className={`text-muted text-xl leading-none transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-muted text-sm leading-relaxed">
                        {role.now}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};

export default RoleAccordion;

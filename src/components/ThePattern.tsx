import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const ThePattern = () => {
  const { ref, isInView } = useScrollReveal();

  return (
    <section className="bg-surface px-5 md:px-10 py-[100px] border-t border-border">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-[720px] mx-auto"
      >
        <p className="font-mono-label text-xs tracking-[3px] uppercase text-gold-accent mb-8">
          WHAT WE KEEP HEARING
        </p>

        <blockquote className="border-l-2 border-l-gold-accent pl-6 mb-8">
          <p
            className="font-serif-display italic text-cream leading-relaxed"
            style={{ fontSize: "clamp(20px, 2.5vw, 26px)" }}
          >
            "We have Copilot. We have ChatGPT. But honestly, most people just
            use it like a better Google search."
          </p>
        </blockquote>

        <p className="text-muted text-[15px] leading-relaxed max-w-[600px]">
          This is the most common thing we hear from teams across every
          industry. Companies invest in AI licenses and infrastructure, but the
          way people actually work day-to-day doesn't change. The gap isn't
          access to AI. It's knowing how to apply it inside real daily work.
        </p>
      </motion.div>
    </section>
  );
};

export default ThePattern;

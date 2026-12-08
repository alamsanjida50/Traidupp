import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const DissonanceBreak = () => {
  const { ref, isInView } = useScrollReveal();

  return (
    <section className="px-5 md:px-10 py-[72px] border-t border-b border-border">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-[600px] mx-auto text-center"
      >
        <p className="font-serif-display italic text-cream leading-relaxed" style={{ fontSize: "clamp(22px, 3vw, 32px)" }}>
          If you believe AI will transform your industry,
          <br />
          <span className="text-red-accent">why haven't you changed how you work?</span>
        </p>
        <p className="font-mono-label text-xs text-muted/60 mt-6 tracking-[1px]">
          That discomfort you just felt is called cognitive dissonance. It means you already know the answer.
        </p>
      </motion.div>
    </section>
  );
};

export default DissonanceBreak;

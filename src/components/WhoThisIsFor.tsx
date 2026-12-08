import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const tags = ["Finance", "Marketing", "Legal", "Operations", "Consulting", "HR"];

const WhoThisIsFor = () => {
  const { ref, isInView } = useScrollReveal();

  return (
    <section className="bg-surface px-5 md:px-10 py-[100px] border-t border-border">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-[640px] mx-auto"
      >
        <p className="font-mono-label text-xs tracking-[3px] uppercase text-gold-accent mb-4">
          WHO THIS IS FOR
        </p>
        <h2
          className="font-serif-display text-cream leading-tight mb-4"
          style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}
        >
          Professionals whose value comes from judgment — not from typing faster.
        </h2>
        <p className="text-muted text-[15px] leading-relaxed mb-8">
          You don't need to become an engineer. You don't need to learn to code.
          You need to know which parts of your existing work AI can handle well,
          which parts it can't, and how to tell the difference.
        </p>

        <div className="flex flex-wrap gap-2">
          {tags.map((tag, i) => (
            <motion.span
              key={tag}
              initial={{ opacity: 0, x: -8 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.3 + i * 0.06, duration: 0.4 }}
              className="font-mono-label text-xs text-muted border border-border px-3 py-1.5"
            >
              {tag}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default WhoThisIsFor;

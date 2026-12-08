import { motion } from "framer-motion";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useCountUp } from "@/hooks/useCountUp";

const stats = [
  { value: 71, label: "of companies that considered AI say lack of expertise is the main reason they haven't adopted it properly", source: "Eurostat 2025" },
  { value: 60, label: "of enterprises report getting no material return from their AI investments so far", source: "BCG 2025" },
  { value: 84, label: "of AI project failures are attributed to people and process issues — not the technology itself", source: "RAND Corporation 2024" },
  { value: 45, label: "of workers expect their roles to shift due to AI but haven't received any training on it", source: "Indeed / McKinsey 2024" },
];

const StatCard = ({ stat, index }: { stat: typeof stats[0]; index: number }) => {
  const { ref, isInView } = useScrollReveal();
  const count = useCountUp(stat.value, isInView);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.12, duration: 0.7, ease: "easeOut" }}
      className="bg-surface border-t-[3px] border-t-red-accent border border-border py-8 px-6"
    >
      <span className="font-mono-label font-bold text-cream block mb-3" style={{ fontSize: "clamp(36px, 4vw, 48px)" }}>
        {count}%
      </span>
      <p className="text-muted text-[14px] leading-relaxed mb-4">{stat.label}</p>
      <span className="font-mono-label text-[10px] text-muted/50 uppercase tracking-wide">
        {stat.source}
      </span>
    </motion.div>
  );
};

const DataWall = () => {
  const { ref, isInView } = useScrollReveal();

  return (
    <section id="proof" className="px-5 md:px-10 py-[100px] border-t border-border">
      <div className="max-w-[920px] mx-auto">
        <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }}>
          <p className="font-mono-label text-xs tracking-[3px] uppercase text-gold-accent mb-4">
            YOU'RE NOT ALONE IN THIS
          </p>
          <h2 className="font-serif-display text-cream leading-tight mb-12" style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}>
            The gap between having AI tools and actually using them well is industry-wide.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px">
          {stats.map((stat, i) => (
            <StatCard key={i} stat={stat} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DataWall;

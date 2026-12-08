import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const FinalCTA = () => {
  const { ref, isInView } = useScrollReveal();
  const navigate = useNavigate();

  const trust = [
    { top: "No coding", bottom: "required" },
    { top: "Role-specific", bottom: "not generic" },
    { top: "Vendor-agnostic", bottom: "honest advice" },
  ];

  return (
    <section id="start" className="relative px-5 md:px-10 py-[120px] border-t border-border">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 50% 50% at 50% 60%, hsla(3,78%,57%,0.06) 0%, transparent 60%)",
        }}
      />
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7 }}
        className="max-w-[600px] mx-auto text-center relative z-10"
      >
        <p className="font-mono-label text-xs tracking-[3px] uppercase text-red-accent mb-6">
          START HERE — FREE — 4 MINUTES
        </p>
        <h2 className="font-serif-display text-cream leading-tight mb-4" style={{ fontSize: "clamp(30px, 4vw, 50px)" }}>
          Find out where you actually stand.
        </h2>
        <p className="text-muted text-base max-w-[460px] mx-auto mb-10 leading-relaxed">
          A short assessment that maps how you currently use AI in your workflow — and where the real opportunities are. No sales pitch. Just an honest score.
        </p>

        <button
          onClick={() => navigate("/assess")}
          className="bg-red-accent text-primary-foreground font-mono-label text-xs tracking-wider uppercase px-8 py-3.5 hover:brightness-110 transition-all mb-4"
        >
          Take the Assessment
        </button>

        <p className="font-mono-label text-[11px] text-muted/40 mb-12">
          Free. No credit card. Takes 4 minutes. Personalised results instantly.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-10">
          {trust.map((t, i) => (
            <div key={i} className="text-center">
              <p className="font-mono-label text-[13px] font-bold text-cream">{t.top}</p>
              <p className="font-mono-label text-[11px] text-muted/40">{t.bottom}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default FinalCTA;

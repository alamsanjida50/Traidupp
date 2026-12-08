import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.7, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
};

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen flex items-center px-5 md:px-10 pt-14">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 15% 50%, hsla(3,78%,57%,0.04) 0%, transparent 50%)",
        }}
      />
      <div className="max-w-[720px] mx-auto relative z-10">
        <motion.p
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="font-mono-label text-xs tracking-[3px] uppercase text-red-accent mb-6"
        >
          THE TOOLS ARE ALREADY ON YOUR DESKTOP
        </motion.p>

        <motion.h1
          custom={1}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="font-serif-display text-cream leading-[1.1] mb-8"
          style={{ fontSize: "clamp(38px, 5.5vw, 68px)" }}
        >
          You already have AI tools.
          <br />
          <span className="text-red-accent italic">
            Are they actually changing
            <br />
            how you work?
          </span>
        </motion.h1>

        <motion.p
          custom={2}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="text-muted text-lg max-w-[540px] mb-10 leading-relaxed"
        >
          Most professionals experiment with AI. Very few integrate it into
          their real workflows. The tools are there. The skills to use them
          properly{" "}
          <span className="text-cream font-semibold">
            inside your actual job
          </span>{" "}
          aren't.
        </motion.p>

        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="flex flex-wrap items-center gap-4"
        >
          <button
            onClick={() => navigate("/assess")}
            className="bg-red-accent text-primary-foreground font-mono-label text-sm tracking-wide uppercase px-6 py-3.5 hover:brightness-110 transition-all"
          >
            See where you stand →
          </button>
          <span className="text-muted font-mono-label text-xs">
            Free. 4 minutes. No sales call.
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;

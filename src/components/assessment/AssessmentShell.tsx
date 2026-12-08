import type { ReactNode } from "react";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  isComplete: boolean;
  /** Field IDs in order; first incomplete one will be flashed if Continue clicked early */
  invalidFieldIds?: string[];
}

const AssessmentShell = ({
  title,
  subtitle,
  children,
  onNext,
  onBack,
  nextLabel = "Continue",
  isComplete,
  invalidFieldIds = [],
}: Props) => {
  const flashTimer = useRef<number | null>(null);

  const handleContinue = () => {
    if (isComplete) {
      onNext();
      return;
    }
    // Flash first invalid field
    const id = invalidFieldIds[0];
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("flash-error");
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      el.classList.remove("flash-error");
    }, 600);
  };

  return (
    <div>
      {/* Header */}
      <div className="px-7 pt-7">
        <span
          className="inline-flex items-center gap-1.5 mb-2.5"
          style={{
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--lime-dark)",
            fontWeight: 500,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "var(--lime)",
              display: "inline-block",
            }}
          />
          Free AI Readiness Audit
        </span>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(22px, 4vw, 26px)",
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            color: "var(--ink)",
            marginBottom: 6,
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              fontSize: "14px",
              fontWeight: 300,
              color: "var(--muted-color)",
              lineHeight: 1.6,
              maxWidth: 480,
            }}
          >
            {subtitle}
          </p>
        )}
        <div style={{ height: 1, background: "var(--warm-mid)", marginTop: 24 }} />
      </div>

      {/* Fields */}
      <div className="px-7 pt-7">
        <div className="space-y-7">{children}</div>

        {isComplete && (
          <div
            className="inline-flex items-center gap-1.5 mt-4"
            style={{
              background: "#F0FAD8",
              color: "var(--lime-dark)",
              fontSize: "11px",
              fontWeight: 500,
              padding: "5px 12px",
              borderRadius: 100,
              animation: "fadeUp 0.25s ease both",
            }}
          >
            <Check size={14} aria-hidden="true" />
            Step complete — ready to continue
          </div>
        )}
      </div>

      {/* Nav */}
      <div className="px-7 pt-7 nav-row">
        {onBack ? (
          <button
            onClick={onBack}
            className="nav-back"
            style={{
              background: "transparent",
              border: "none",
              color: "var(--muted-color)",
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 0",
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back
          </button>
        ) : (
          <span />
        )}
        <button
          onClick={handleContinue}
          className="continue-btn"
          style={{
            background: isComplete ? "var(--lime)" : "var(--ink)",
            color: isComplete ? "#1a2900" : "var(--cream)",
            padding: "13px 28px",
            borderRadius: 100,
            fontSize: 14,
            fontWeight: 500,
            border: "none",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            transition: "transform 0.15s ease, background 0.15s ease, color 0.15s ease",
          }}
        >
          {nextLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default AssessmentShell;

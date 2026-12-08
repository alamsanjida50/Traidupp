import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AssessmentStep1 from "@/components/assessment/AssessmentStep1";
import AssessmentStep2 from "@/components/assessment/AssessmentStep2";
import AssessmentStep3 from "@/components/assessment/AssessmentStep3";
import AssessmentStep4 from "@/components/assessment/AssessmentStep4";
import AssessmentStep5 from "@/components/assessment/AssessmentStep5";
import AssessmentConfirmation from "@/components/assessment/AssessmentConfirmation";

export interface AssessmentData {
  // Step 1
  department: string;
  roleTitle: string;
  seniority: string;
  teamSize: string;
  deliverables: string;
  // Step 2
  aiTools: string[];
  aiFrequency: string;
  aiUseCases: string[];
  // Step 3
  slowTasks: string[];
  slowHours: string;
  aiConfidence: string;
  // Step 4
  industry: string;
  companySize: string;
  aiDeployment: string;
  aiTraining: string;
  // Step 5
  fullName: string;
  email: string;
  organization: string;
  auditFocus: string;
}

const STEP_LABELS = [
  "Role context",
  "Current AI usage",
  "Workflow friction",
  "Organisation",
  "Delivery",
];

const TOTAL_STEPS = 5;

const Assessment = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [direction, setDirection] = useState(1);
  const [data, setData] = useState<AssessmentData>({
    department: "",
    roleTitle: "",
    seniority: "",
    teamSize: "",
    deliverables: "",
    aiTools: [],
    aiFrequency: "",
    aiUseCases: [],
    slowTasks: [],
    slowHours: "",
    aiConfidence: "",
    industry: "",
    companySize: "",
    aiDeployment: "",
    aiTraining: "",
    fullName: "",
    email: "",
    organization: "",
    auditFocus: "",
  });

  const update = (partial: Partial<AssessmentData>) => {
    setData((prev) => ({ ...prev, ...partial }));
  };

  const next = () => {
    setDirection(1);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };
  const back = () => {
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 1));
  };

  const progressPercent = submitted ? 100 : Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-screen" style={{ background: "var(--cream)" }}>
      {/* Top nav */}
      <nav className="sticky top-0 z-50 backdrop-blur-md" style={{ background: "rgba(247,244,238,0.85)", borderBottom: "1px solid var(--warm-mid)" }}>
        <div className="max-w-[680px] mx-auto h-14 flex items-center justify-between px-7">
          <button onClick={() => navigate("/")} className="flex items-center gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--lime)" }} />
            <span className="text-[12px] tracking-[0.18em] uppercase font-medium" style={{ color: "var(--ink)" }}>
              Traidupp
            </span>
          </button>
          <button
            onClick={() => navigate("/")}
            className="text-[12px]"
            style={{ color: "var(--muted-color)" }}
          >
            Exit
          </button>
        </div>
      </nav>

      <main className="pt-6 pb-16">
        <div className="max-w-[680px] mx-auto" style={{ background: "var(--cream)" }}>
          {/* Progress bar */}
          {!submitted && (
            <div className="px-7 pt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] uppercase font-medium" style={{ letterSpacing: "0.1em", color: "var(--muted-color)" }}>
                  Step {step} of {TOTAL_STEPS} — {STEP_LABELS[step - 1]}
                </span>
                <span className="text-[11px] uppercase font-medium" style={{ letterSpacing: "0.1em", color: "var(--muted-color)" }}>
                  {progressPercent}%
                </span>
              </div>
              <div className="h-[3px] rounded-full overflow-hidden" style={{ background: "var(--warm-mid)" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: "var(--ink)" }}
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </div>
          )}

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={submitted ? "done" : step}
              custom={direction}
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {submitted ? (
                <AssessmentConfirmation email={data.email} />
              ) : (
                <>
                  {step === 1 && <AssessmentStep1 data={data} update={update} next={next} />}
                  {step === 2 && <AssessmentStep2 data={data} update={update} next={next} back={back} />}
                  {step === 3 && <AssessmentStep3 data={data} update={update} next={next} back={back} />}
                  {step === 4 && <AssessmentStep4 data={data} update={update} next={next} back={back} />}
                  {step === 5 && <AssessmentStep5 data={data} update={update} onSubmit={() => setSubmitted(true)} back={back} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default Assessment;

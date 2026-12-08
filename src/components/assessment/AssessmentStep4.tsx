import type { AssessmentData } from "@/pages/Assessment";
import AssessmentShell from "./AssessmentShell";
import FieldLabel from "./FieldLabel";
import SelectableChip from "./SelectableChip";
import SelectedTick from "./SelectedTick";

const INDUSTRIES = [
  "Financial services",
  "Legal & professional services",
  "Consulting & advisory",
  "Healthcare & life sciences",
  "Technology",
  "Consumer goods & retail",
  "Public sector",
  "Other",
];
const SIZES = ["Under 50 people", "50–250", "250–1,000", "1,000–5,000", "5,000+"];
const DEPLOY = ["Yes, company-wide", "Yes, in some teams", "Piloting / exploring", "No formal deployment"];
const TRAINING = ["Yes, a formal one", "Informal / ad hoc", "Nothing yet", "I don't know"];

interface Props {
  data: AssessmentData;
  update: (d: Partial<AssessmentData>) => void;
  next: () => void;
  back: () => void;
}

const AssessmentStep4 = ({ data, update, next, back }: Props) => {
  const isComplete = !!(data.industry && data.companySize && data.aiDeployment && data.aiTraining);
  const invalidIds: string[] = [];
  if (!data.industry) invalidIds.push("field-industry");
  if (!data.companySize) invalidIds.push("field-companySize");
  if (!data.aiDeployment) invalidIds.push("field-aiDeployment");
  if (!data.aiTraining) invalidIds.push("field-aiTraining");

  return (
    <AssessmentShell
      title="Tell us about your organisation."
      subtitle="This helps us benchmark your situation and make the recommendations relevant."
      onNext={next}
      onBack={back}
      isComplete={isComplete}
      invalidFieldIds={invalidIds}
    >
      <div id="field-industry">
        <FieldLabel>Industry</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((i) => (
            <SelectableChip key={i} label={i} selected={data.industry === i} onClick={() => update({ industry: i })} />
          ))}
        </div>
        <SelectedTick show={!!data.industry} />
      </div>

      <div id="field-companySize">
        <FieldLabel>Company size</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <SelectableChip key={s} label={s} selected={data.companySize === s} onClick={() => update({ companySize: s })} />
          ))}
        </div>
        <SelectedTick show={!!data.companySize} />
      </div>

      <div id="field-aiDeployment">
        <FieldLabel>Has your organisation formally deployed any AI tools?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {DEPLOY.map((d) => (
            <SelectableChip key={d} label={d} selected={data.aiDeployment === d} onClick={() => update({ aiDeployment: d })} />
          ))}
        </div>
        <SelectedTick show={!!data.aiDeployment} />
      </div>

      <div id="field-aiTraining">
        <FieldLabel>Is there an AI training programme in place?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {TRAINING.map((t) => (
            <SelectableChip key={t} label={t} selected={data.aiTraining === t} onClick={() => update({ aiTraining: t })} />
          ))}
        </div>
        <SelectedTick show={!!data.aiTraining} />
      </div>
    </AssessmentShell>
  );
};

export default AssessmentStep4;

import type { AssessmentData } from "@/pages/Assessment";
import AssessmentShell from "./AssessmentShell";
import FieldLabel from "./FieldLabel";
import SelectableChip from "./SelectableChip";
import SelectedTick from "./SelectedTick";

const SLOW_TASKS = [
  "Writing first drafts",
  "Reviewing long documents",
  "Preparing reports",
  "Finding information internally",
  "Formatting & layout work",
  "Meeting follow-up & notes",
  "Coordinating across teams",
  "Data entry & admin",
];
const SLOW_HOURS = ["Less than 2 hours", "2–5 hours", "5–10 hours", "More than 10 hours"];
const CONFIDENCE = ["Not at all", "Slightly", "Fairly confident", "Very confident"];

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

interface Props {
  data: AssessmentData;
  update: (d: Partial<AssessmentData>) => void;
  next: () => void;
  back: () => void;
}

const AssessmentStep3 = ({ data, update, next, back }: Props) => {
  const isComplete = data.slowTasks.length > 0 && !!data.slowHours && !!data.aiConfidence;
  const invalidIds: string[] = [];
  if (!data.slowTasks.length) invalidIds.push("field-slowTasks");
  if (!data.slowHours) invalidIds.push("field-slowHours");
  if (!data.aiConfidence) invalidIds.push("field-aiConfidence");

  return (
    <AssessmentShell
      title="Where does your work slow down?"
      subtitle="These are the gaps we look for. Pick everything that applies."
      onNext={next}
      onBack={back}
      isComplete={isComplete}
      invalidFieldIds={invalidIds}
    >
      <div id="field-slowTasks">
        <FieldLabel>Which tasks take longer than they should?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {SLOW_TASKS.map((t) => (
            <SelectableChip key={t} label={t} selected={data.slowTasks.includes(t)} onClick={() => update({ slowTasks: toggle(data.slowTasks, t) })} />
          ))}
        </div>
        <SelectedTick show={data.slowTasks.length > 0} />
      </div>

      <div id="field-slowHours">
        <FieldLabel>On a typical week, roughly how many hours do you spend on these slower tasks?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {SLOW_HOURS.map((h) => (
            <SelectableChip key={h} label={h} selected={data.slowHours === h} onClick={() => update({ slowHours: h })} />
          ))}
        </div>
        <SelectedTick show={!!data.slowHours} />
      </div>

      <div id="field-aiConfidence">
        <FieldLabel>How confident are you that AI could help with these?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {CONFIDENCE.map((c) => (
            <SelectableChip key={c} label={c} selected={data.aiConfidence === c} onClick={() => update({ aiConfidence: c })} />
          ))}
        </div>
        <SelectedTick show={!!data.aiConfidence} />
      </div>
    </AssessmentShell>
  );
};

export default AssessmentStep3;

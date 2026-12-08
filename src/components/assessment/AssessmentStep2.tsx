import type { AssessmentData } from "@/pages/Assessment";
import AssessmentShell from "./AssessmentShell";
import FieldLabel from "./FieldLabel";
import SelectableChip from "./SelectableChip";
import SelectedTick from "./SelectedTick";

const AI_TOOLS = ["ChatGPT / GPT-4", "Microsoft Copilot", "Google Gemini", "Claude", "Notion AI", "Perplexity", "None yet", "Other"];
const FREQUENCIES = ["Never", "A few times a month", "A few times a week", "Daily", "Multiple times a day"];
const USE_CASES = ["Writing & editing", "Summarising documents", "Research & analysis", "Presentations & slides", "Data work", "Email & communication", "Something else"];

interface Props {
  data: AssessmentData;
  update: (d: Partial<AssessmentData>) => void;
  next: () => void;
  back: () => void;
}

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

const AssessmentStep2 = ({ data, update, next, back }: Props) => {
  const isComplete = data.aiTools.length > 0 && !!data.aiFrequency && data.aiUseCases.length > 0;
  const invalidIds: string[] = [];
  if (!data.aiTools.length) invalidIds.push("field-aiTools");
  if (!data.aiFrequency) invalidIds.push("field-aiFrequency");
  if (!data.aiUseCases.length) invalidIds.push("field-aiUseCases");

  return (
    <AssessmentShell
      title="How are you using AI today?"
      subtitle="Be honest. Most people are using it less than they think — or more than they admit."
      onNext={next}
      onBack={back}
      isComplete={isComplete}
      invalidFieldIds={invalidIds}
    >
      <div id="field-aiTools">
        <FieldLabel>Which AI tools have you used in the last month?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {AI_TOOLS.map((t) => (
            <SelectableChip key={t} label={t} selected={data.aiTools.includes(t)} onClick={() => update({ aiTools: toggle(data.aiTools, t) })} />
          ))}
        </div>
        <SelectedTick show={data.aiTools.length > 0} />
      </div>

      <div id="field-aiFrequency">
        <FieldLabel>How often do you use AI for work?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {FREQUENCIES.map((f) => (
            <SelectableChip key={f} label={f} selected={data.aiFrequency === f} onClick={() => update({ aiFrequency: f })} />
          ))}
        </div>
        <SelectedTick show={!!data.aiFrequency} />
      </div>

      <div id="field-aiUseCases">
        <FieldLabel>What do you mainly use it for?</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {USE_CASES.map((u) => (
            <SelectableChip key={u} label={u} selected={data.aiUseCases.includes(u)} onClick={() => update({ aiUseCases: toggle(data.aiUseCases, u) })} />
          ))}
        </div>
        <SelectedTick show={data.aiUseCases.length > 0} />
      </div>
    </AssessmentShell>
  );
};

export default AssessmentStep2;

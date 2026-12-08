import type { AssessmentData } from "@/pages/Assessment";
import AssessmentShell from "./AssessmentShell";
import FieldLabel from "./FieldLabel";
import SelectableChip from "./SelectableChip";
import SelectedTick from "./SelectedTick";
import TextInput from "./TextInput";
import TextArea from "./TextArea";
import { User, Users, Building, Building2 } from "lucide-react";

const DEPARTMENTS = [
  "Finance & Accounting",
  "Marketing & Comms",
  "Legal & Compliance",
  "Operations & Supply Chain",
  "Strategy & Consulting",
  "HR & People",
];
const SENIORITY = ["Individual contributor", "Team lead", "Manager", "Director / VP", "C-Suite"];
const TEAM_SIZES: { label: string; icon: React.ReactNode }[] = [
  { label: "Just me", icon: <User size={18} /> },
  { label: "2–5", icon: <Users size={18} /> },
  { label: "6–15", icon: <Users size={18} /> },
  { label: "16–50", icon: <Building size={18} /> },
  { label: "50+", icon: <Building2 size={18} /> },
];

interface Props {
  data: AssessmentData;
  update: (d: Partial<AssessmentData>) => void;
  next: () => void;
}

const AssessmentStep1 = ({ data, update, next }: Props) => {
  const isComplete = !!(
    data.department &&
    data.roleTitle.trim().length >= 2 &&
    data.seniority &&
    data.teamSize &&
    data.deliverables.trim().length >= 10
  );

  const invalidIds: string[] = [];
  if (!data.department) invalidIds.push("field-department");
  if (data.roleTitle.trim().length < 2) invalidIds.push("field-roleTitle");
  if (!data.seniority) invalidIds.push("field-seniority");
  if (!data.teamSize) invalidIds.push("field-teamSize");
  if (data.deliverables.trim().length < 10) invalidIds.push("field-deliverables");

  return (
    <AssessmentShell
      title="Tell us about your role."
      subtitle="Not your job title — what you actually do day to day. This shapes every recommendation we make."
      onNext={next}
      isComplete={isComplete}
      invalidFieldIds={invalidIds}
    >
      <div id="field-department">
        <FieldLabel>Department</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {DEPARTMENTS.map((d) => (
            <SelectableChip key={d} label={d} selected={data.department === d} onClick={() => update({ department: d })} />
          ))}
        </div>
        <SelectedTick show={!!data.department} />
      </div>

      <div id="field-roleTitle">
        <FieldLabel htmlFor="role-title">Role title</FieldLabel>
        <TextInput
          id="role-title"
          value={data.roleTitle}
          onChange={(v) => update({ roleTitle: v })}
          placeholder="e.g. Financial Analyst, Marketing Manager"
        />
        <p className="hint-text">Type your exact title — we use this to tailor your gap report.</p>
      </div>

      <div id="field-seniority">
        <FieldLabel>Seniority</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {SENIORITY.map((s) => (
            <SelectableChip key={s} label={s} selected={data.seniority === s} onClick={() => update({ seniority: s })} />
          ))}
        </div>
        <SelectedTick show={!!data.seniority} />
      </div>

      <div id="field-teamSize">
        <FieldLabel>Team size</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {TEAM_SIZES.map((t) => (
            <SelectableChip
              key={t.label}
              label={t.label}
              icon={t.icon}
              stacked
              selected={data.teamSize === t.label}
              onClick={() => update({ teamSize: t.label })}
            />
          ))}
        </div>
        <SelectedTick show={!!data.teamSize} />
      </div>

      <div id="field-deliverables">
        <FieldLabel htmlFor="deliverables" hint="— what do you actually produce?">
          Main deliverables
        </FieldLabel>
        <TextArea
          id="deliverables"
          value={data.deliverables}
          onChange={(v) => update({ deliverables: v })}
          placeholder="e.g. Monthly financial reports, investor presentations, contract reviews, campaign briefs..."
        />
        <p className="hint-text">Be specific. "Reports" is less useful than "monthly P&amp;L summaries for the CFO."</p>
      </div>
    </AssessmentShell>
  );
};

export default AssessmentStep1;

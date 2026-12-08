import { useRef } from "react";
import type { AssessmentData } from "@/pages/Assessment";
import AssessmentShell from "./AssessmentShell";
import FieldLabel from "./FieldLabel";
import TextInput from "./TextInput";
import TextArea from "./TextArea";

interface Props {
  data: AssessmentData;
  update: (d: Partial<AssessmentData>) => void;
  onSubmit: () => void;
  back: () => void;
}

const emailValid = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

const AssessmentStep5 = ({ data, update, onSubmit, back }: Props) => {
  const isComplete = !!(data.fullName.trim() && emailValid(data.email) && data.organization.trim());
  const invalidIds: string[] = [];
  if (!data.fullName.trim()) invalidIds.push("field-fullName");
  if (!emailValid(data.email)) invalidIds.push("field-email");
  if (!data.organization.trim()) invalidIds.push("field-organization");

  return (
    <AssessmentShell
      title="Where should we send your gap report?"
      subtitle="Your personalised report will be ready within 48 hours. No sales call required unless you want one."
      onNext={onSubmit}
      onBack={back}
      nextLabel="Send my audit request"
      isComplete={isComplete}
      invalidFieldIds={invalidIds}
    >
      <div id="field-fullName">
        <FieldLabel htmlFor="full-name">Full name</FieldLabel>
        <TextInput id="full-name" value={data.fullName} onChange={(v) => update({ fullName: v })} placeholder="Your full name" />
      </div>

      <div id="field-email">
        <FieldLabel htmlFor="work-email">Work email</FieldLabel>
        <TextInput id="work-email" type="email" value={data.email} onChange={(v) => update({ email: v })} placeholder="your@company.com" />
        <p className="hint-text">We send the report here. We don't share it. Ever.</p>
      </div>

      <div id="field-organization">
        <FieldLabel htmlFor="org">Organisation</FieldLabel>
        <TextInput id="org" value={data.organization} onChange={(v) => update({ organization: v })} placeholder="Company name" />
      </div>

      <div>
        <FieldLabel htmlFor="audit-focus">Is there anything specific you want the audit to address?</FieldLabel>
        <TextArea
          id="audit-focus"
          value={data.auditFocus}
          onChange={(v) => update({ auditFocus: v })}
          placeholder='e.g. "We just rolled out Copilot and nobody is using it" or "Our finance team needs to be faster on reporting"'
          minHeight={72}
        />
      </div>

      <p style={{ fontSize: 12, color: "var(--muted-color)", lineHeight: 1.6 }}>
        By submitting, you agree to receive your audit report and occasional updates from Traidupp. Unsubscribe any time.
      </p>
    </AssessmentShell>
  );
};

export default AssessmentStep5;

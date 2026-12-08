import { Check } from "lucide-react";

const SelectedTick = ({ show }: { show: boolean }) => {
  if (!show) return null;
  return (
    <span
      className="inline-flex items-center gap-1 mt-2.5"
      style={{
        fontSize: 11,
        color: "var(--lime-dark)",
        fontWeight: 500,
        letterSpacing: "0.03em",
      }}
    >
      <Check size={12} aria-hidden="true" /> Selected
    </span>
  );
};

export default SelectedTick;

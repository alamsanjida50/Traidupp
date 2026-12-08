import type { ReactNode } from "react";

interface Props {
  label: string;
  selected: boolean;
  onClick: () => void;
  icon?: ReactNode;
  stacked?: boolean;
}

const SelectableChip = ({ label, selected, onClick, icon, stacked = false }: Props) => {
  const base: React.CSSProperties = {
    border: `1.5px solid ${selected ? "var(--ink)" : "var(--warm-mid)"}`,
    background: selected ? "var(--ink)" : "#ffffff",
    color: selected ? "var(--cream)" : "var(--muted-color)",
    fontWeight: selected ? 500 : 400,
    fontSize: "13px",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
  };

  if (stacked) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="hover-chip"
        style={{
          ...base,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          padding: "12px 16px",
          minWidth: 72,
        }}
      >
        {icon && (
          <span aria-hidden="true" style={{ display: "inline-flex", color: "currentColor" }}>
            {icon}
          </span>
        )}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="hover-chip"
      style={{
        ...base,
        padding: "10px 16px",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      {icon && (
        <span aria-hidden="true" style={{ display: "inline-flex" }}>
          {icon}
        </span>
      )}
      {label}
    </button>
  );
};

export default SelectableChip;

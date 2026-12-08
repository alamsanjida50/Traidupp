import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
}

const FieldLabel = ({ children, htmlFor, hint }: Props) => (
  <label
    htmlFor={htmlFor}
    className="block mb-2.5"
    style={{
      fontSize: "11px",
      letterSpacing: "0.09em",
      textTransform: "uppercase",
      color: "var(--muted-color)",
      fontWeight: 500,
    }}
  >
    {children}
    {hint && (
      <span
        style={{
          fontWeight: 400,
          textTransform: "none",
          letterSpacing: 0,
          color: "#B5B0A8",
          fontSize: "11px",
          marginLeft: "6px",
        }}
      >
        {hint}
      </span>
    )}
  </label>
);

export default FieldLabel;

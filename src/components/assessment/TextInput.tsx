interface Props {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  ariaInvalid?: boolean;
}

const TextInput = ({ id, value, onChange, placeholder, type = "text", ariaInvalid }: Props) => (
  <input
    id={id}
    type={type}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    aria-invalid={ariaInvalid || undefined}
    className="assessment-input"
  />
);

export default TextInput;

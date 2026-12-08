interface Props {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minHeight?: number;
}

const TextArea = ({ id, value, onChange, placeholder, minHeight = 90 }: Props) => (
  <textarea
    id={id}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    style={{ minHeight }}
    className="assessment-input assessment-textarea"
  />
);

export default TextArea;

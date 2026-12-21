import './Checkbox.css';

export default function Checkbox({ checked, onChange, label, hideLabel = false, className = '' }) {
  return (
    <label className={`checkbox ${className}`.trim()}>
      <input type="checkbox" className="checkbox__input" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className={hideLabel ? 'visually-hidden' : 'checkbox__label'}>{label}</span>
    </label>
  );
}

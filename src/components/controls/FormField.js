import { useId } from 'react';
import chevronDownIcon from '../../assets/icons/chevron-down.svg';
import './FormField.css';

/** Label stacked above a control. `children` receives the generated id for the control. */
export default function FormField({ label, children, className = '' }) {
  const id = useId();
  return (
    <div className={`form-field ${className}`.trim()}>
      <label className="form-field__label" htmlFor={id}>
        {label}
      </label>
      {children(id)}
    </div>
  );
}

export function SelectInput({ id, value, options, onChange, placeholder = 'Select' }) {
  return (
    <div className="form-select">
      <select id={id} className="form-control form-select__field" value={value} onChange={(event) => onChange(event.target.value)}>
        {value === '' && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <img className="form-select__chevron" src={chevronDownIcon} alt="" width="16" height="16" />
    </div>
  );
}

export function TextInput({ id, value, onChange, placeholder }) {
  return (
    <input
      id={id}
      type="text"
      className="form-control"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

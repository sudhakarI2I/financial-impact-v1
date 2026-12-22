import { useId } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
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
      <KeyboardArrowDownIcon className="form-select__chevron" sx={{ fontSize: 20 }} />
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

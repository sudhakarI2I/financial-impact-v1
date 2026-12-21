import searchIcon from '../../assets/icons/search.svg';
import './SearchInput.css';

/** Full-width search box with a leading magnifier ("Search anything"). */
export default function SearchInput({ value, onChange, placeholder = 'Search', label, className = '' }) {
  return (
    <label className={`search-input ${className}`.trim()}>
      <span className="visually-hidden">{label || placeholder}</span>
      <img className="search-input__icon" src={searchIcon} alt="" width="16" height="16" />
      <input
        type="search"
        className="search-input__field"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

import './Button.css';

/**
 * Text button used across the Claims Summary toolbar and filters.
 * variant: 'outline' (white, grey border) | 'primary' (dark pill, "Apply Filters") | 'subtle' (grey fill, "Modify")
 * active: selected state of a toggle button (the "Filters" button while the filter panel is open).
 */
export default function Button({ variant = 'outline', active = false, icon, iconAfter, className = '', children, ...props }) {
  const classes = ['btn', `btn--${variant}`, active ? 'btn--active' : '', className].filter(Boolean).join(' ');
  return (
    <button type="button" className={classes} {...props}>
      {icon && <img className="btn__icon" src={icon} alt="" width="16" height="16" />}
      {children}
      {iconAfter && <img className="btn__icon" src={iconAfter} alt="" width="16" height="16" />}
    </button>
  );
}

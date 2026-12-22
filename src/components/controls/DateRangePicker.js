import { useEffect, useRef, useState } from 'react';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { CHEVRON } from './iconSizes.js';
import './DateRangePicker.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* Dates travel as ISO strings (yyyy-mm-dd) and are built from local parts so time zones never shift a day. */
export function parseIso(iso) {
  if (!iso) return null;
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toIso(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "7/1/2025" — the trigger format in the design. */
export function formatShort(iso) {
  const date = parseIso(iso);
  return date ? `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}` : '';
}

/** "07/01/25" — the applied-filter chip format in the design. */
export function formatChip(iso) {
  const date = parseIso(iso);
  if (!date) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${String(date.getFullYear()).slice(-2)}`;
}

function monthDays(viewYear, viewMonth) {
  const first = new Date(viewYear, viewMonth, 1);
  const cells = [];
  for (let i = 0; i < first.getDay(); i += 1) cells.push(null);
  const count = new Date(viewYear, viewMonth + 1, 0).getDate();
  for (let day = 1; day <= count; day += 1) cells.push(new Date(viewYear, viewMonth, day));
  return cells;
}

/**
 * Start/end date picker. The trigger looks like the other filter inputs ("7/1/2025 - 6/1/2026" + calendar
 * icon); it opens a one-month calendar where the first click sets the start and the second the end.
 * value: { start, end } ISO strings, or null when cleared.
 */
export default function DateRangePicker({ id, value, onChange, placeholder = 'Select date range' }) {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(null);
  const [hover, setHover] = useState(null);
  const initial = parseIso(value?.start) || new Date();
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      const start = parseIso(value?.start) || new Date();
      setView({ year: start.getFullYear(), month: start.getMonth() });
      setDraftStart(null);
      setHover(null);
    }
    setOpen((current) => !current);
  };

  const shiftMonth = (delta) => {
    setView(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const pick = (date) => {
    const iso = toIso(date);
    if (!draftStart) {
      setDraftStart(iso);
      return;
    }
    const [start, end] = iso < draftStart ? [iso, draftStart] : [draftStart, iso];
    onChange({ start, end });
    setDraftStart(null);
    setOpen(false);
  };

  // While picking, the range previews from the first click to the hovered day.
  const rangeStart = draftStart ? [draftStart, hover || draftStart].sort()[0] : value?.start;
  const rangeEnd = draftStart ? [draftStart, hover || draftStart].sort()[1] : value?.end;

  const label = value ? `${formatShort(value.start)} - ${formatShort(value.end)}` : '';

  return (
    <div className="date-range" ref={rootRef}>
      <button
        id={id}
        type="button"
        className={`form-control date-range__trigger${label ? '' : ' is-empty'}`}
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="date-range__value">{label || placeholder}</span>
        <CalendarTodayOutlinedIcon className="date-range__icon" sx={{ fontSize: 16 }} />
      </button>

      {open && (
        <div className="date-range__popover" role="dialog" aria-label="Choose start and end dates">
          <div className="date-range__header">
            <button type="button" className="icon-button date-range__nav" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              <ChevronRightIcon className="date-range__prev" sx={CHEVRON} />
            </button>
            <span className="date-range__month">
              {MONTHS[view.month]} {view.year}
            </span>
            <button type="button" className="icon-button date-range__nav" onClick={() => shiftMonth(1)} aria-label="Next month">
              <ChevronRightIcon sx={CHEVRON} />
            </button>
          </div>

          <div className="date-range__grid" onMouseLeave={() => setHover(null)}>
            {WEEKDAYS.map((day) => (
              <span key={day} className="date-range__weekday">
                {day}
              </span>
            ))}
            {monthDays(view.year, view.month).map((date, index) => {
              if (!date) return <span key={`blank-${index}`} />;
              const iso = toIso(date);
              const isEdge = iso === rangeStart || iso === rangeEnd;
              const inRange = rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd;
              return (
                <button
                  key={iso}
                  type="button"
                  className={`date-range__day${isEdge ? ' is-edge' : ''}${inRange ? ' is-in-range' : ''}`}
                  onClick={() => pick(date)}
                  onMouseEnter={() => setHover(iso)}
                  aria-pressed={isEdge}
                  aria-label={date.toDateString()}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <p className="date-range__hint">{draftStart ? 'Select the end date' : 'Select the start date'}</p>
        </div>
      )}
    </div>
  );
}

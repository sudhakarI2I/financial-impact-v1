import { formatChip } from '../controls/DateRangePicker.js';

/** A filter counts as applied when it holds a value (a date range, or a non-empty string). */
export function isFilterSet(value) {
  if (value && typeof value === 'object') return Boolean(value.start && value.end);
  return value !== '' && value != null;
}

export function emptyValue(field) {
  return field.type === 'dateRange' ? null : '';
}

/**
 * Chip text. Date ranges show their dates ("Optum Receipt Date : 01/01/26 - 03/31/26"); the design shows the
 * other filters by name only, so their value is left to the chip's tooltip.
 */
export function chipText(field, value) {
  const label = field.chipLabel || field.label;
  if (field.type === 'dateRange') return `${label} : ${formatChip(value.start)} - ${formatChip(value.end)}`;
  return label;
}

export function chipTitle(field, value) {
  if (field.type === 'dateRange') return chipText(field, value);
  return `${field.chipLabel || field.label}: ${value}`;
}

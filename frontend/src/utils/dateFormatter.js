/**
 * Formats a Date object or ISO string to a human-readable Month Year string.
 * E.g., "2023-01-15T00:00:00.000Z" -> "Jan 2023"
 */
export const formatMonthYear = (dateString, isCurrent = false) => {
  if (isCurrent) return 'Present';
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC' // using UTC to avoid local timezone offset shifting the day
  });
};

/**
 * Formats a Date object or ISO string into a "YYYY-MM-DD" format suitable for HTML date inputs.
 */
export const formatInputDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  return date.toISOString().split('T')[0];
};

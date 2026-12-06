// Small helpers for showing dates and times.

// "2026-12-06T15:30:00.000Z" -> "Dec 6, 9:00 PM" (in the viewer's time zone)
export function formatDateTime(value) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

// An ISO date -> "2026-12-06T21:00", the format a <input type="datetime-local"> needs
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

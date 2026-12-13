// Display formatting shared by the HUD and panels.

// 8 -> "8:00 AM", 13.5 -> "1:30 PM", 24 -> "12:00 AM" (midnight)
export function formatClock(hour) {
  const totalMinutes = Math.round(hour * 60);
  const h24 = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
}

// "2025-08-20" -> "Wed, Aug 20". Parsed by hand: new Date("2025-08-20")
// means midnight UTC, which is the previous evening in St. Louis.
export function formatDate(iso) {
  const [y, mo, d] = iso.split('-').map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Display formatting shared by the HUD and panels.

// "2025-08-20" -> "Wed, Aug 20". Parsed by hand: new Date("2025-08-20")
// means midnight UTC, which is the previous evening in St. Louis.
export function formatDate(iso) {
  const [y, mo, d] = iso.split('-').map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

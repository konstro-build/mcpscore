function color(total: number): string {
  if (total >= 90) return "brightgreen";
  if (total >= 80) return "green";
  if (total >= 70) return "yellowgreen";
  if (total >= 60) return "yellow";
  if (total >= 40) return "orange";
  return "red";
}

/** A static shields.io badge URL — no hosting required. */
export function badgeUrl(total: number): string {
  const msg = encodeURIComponent(`${total}/100`);
  return `https://img.shields.io/badge/MCP%20Quality-${msg}-${color(total)}`;
}

/** Ready-to-paste README markdown for a server's badge. */
export function badgeMarkdown(total: number, linkUrl = "https://github.com/konstro-build/mcpscore"): string {
  return `[![MCP Quality](${badgeUrl(total)})](${linkUrl})`;
}

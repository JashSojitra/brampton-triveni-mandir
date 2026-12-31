// New Year 2027 timing, in Toronto time. `?nye=<seconds before midnight>` previews any moment
// (for example ?nye=10 shows the last ten seconds, ?nye=-60 one minute after midnight).

export const MIDNIGHT = Date.UTC(2027, 0, 1, 5, 0, 0); // 12:00 am Jan 1 2027, Toronto (UTC-5)
export const HERO_FIREWORKS_UNTIL = Date.UTC(2027, 0, 8, 5, 0, 0); // end of Jan 7, Toronto

export function previewOffset() {
  if (typeof location === "undefined") return 0;
  const q = new URLSearchParams(location.search).get("nye");
  return q !== null && q !== "" && !Number.isNaN(Number(q)) ? MIDNIGHT - Number(q) * 1000 - Date.now() : 0;
}

// Small covers that ship with the website, so the newsstand loads fast.
// A cover uploaded in the admin panel after this date replaces the built-in one.
const BUILT_IN_AT = Date.UTC(2026, 11, 24);
const BUILT_IN = new Set([1, ...Array.from({ length: 48 }, (_, k) => k + 17)]);

export function coverOf(template) {
  const uploaded = Number(/-(\d{13})\./.exec(template.coverImg || "")?.[1] || 0);
  return BUILT_IN.has(template.id) && uploaded < BUILT_IN_AT ? `/site/covers/${template.id}.webp` : template.coverImg;
}

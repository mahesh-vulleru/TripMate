const STORAGE_KEY = 'tripmate_recent_destinations';
const MAX_RECENT_DESTINATIONS = 3;

export function getRecentlyViewedDestinationSlugs(): string[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const value: unknown = JSON.parse(saved);
    if (!Array.isArray(value)) return [];
    return value.filter((slug): slug is string => typeof slug === 'string').slice(0, MAX_RECENT_DESTINATIONS);
  } catch {
    return [];
  }
}

export function recordRecentlyViewedDestination(slug: string): void {
  if (!slug.trim()) return;
  try {
    const previous = getRecentlyViewedDestinationSlugs();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([slug, ...previous.filter((item) => item !== slug)].slice(0, MAX_RECENT_DESTINATIONS))
    );
  } catch {
    // Browsing remains available when storage is disabled or full.
  }
}

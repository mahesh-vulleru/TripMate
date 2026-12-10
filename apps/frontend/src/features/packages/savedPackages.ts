const STORAGE_KEY = 'tripmate_saved_packages';
const CHANGE_EVENT = 'tripmate:saved-packages-change';

export function getSavedPackageSlugs(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored)
      ? stored.filter((slug): slug is string => typeof slug === 'string').slice(0, 100)
      : [];
  } catch {
    return [];
  }
}

export function isPackageSaved(slug: string): boolean {
  return getSavedPackageSlugs().includes(slug);
}

export function toggleSavedPackage(slug: string): boolean {
  const saved = getSavedPackageSlugs();
  const isSaved = saved.includes(slug);
  const next = isSaved ? saved.filter((item) => item !== slug) : [slug, ...saved].slice(0, 100);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return !isSaved;
  } catch {
    return isSaved;
  }
}

export function subscribeToSavedPackages(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

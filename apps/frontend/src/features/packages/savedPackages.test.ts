import { beforeEach, describe, expect, it } from 'vitest';
import { getSavedPackageSlugs, isPackageSaved, toggleSavedPackage } from './savedPackages';

beforeEach(() => window.localStorage.clear());

describe('saved package preferences', () => {
  it('saves, deduplicates, and removes package slugs', () => {
    expect(toggleSavedPackage('kyoto-trail')).toBe(true);
    window.localStorage.setItem('tripmate_saved_packages', '["kyoto-trail","kyoto-trail"]');
    expect(getSavedPackageSlugs()).toEqual(['kyoto-trail', 'kyoto-trail']);
    expect(toggleSavedPackage('kyoto-trail')).toBe(false);
    expect(toggleSavedPackage('alpine-retreat')).toBe(true);
    expect(getSavedPackageSlugs()).toEqual(['alpine-retreat']);
    expect(isPackageSaved('alpine-retreat')).toBe(true);
  });

  it('ignores malformed saved data', () => {
    window.localStorage.setItem('tripmate_saved_packages', '{bad json');
    expect(getSavedPackageSlugs()).toEqual([]);
  });
});

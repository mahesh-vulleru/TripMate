import { beforeEach, describe, expect, it } from 'vitest';
import { getRecentlyViewedDestinationSlugs, recordRecentlyViewedDestination } from './recentlyViewed';

describe('recently viewed destinations', () => {
  beforeEach(() => localStorage.clear());

  it('keeps the latest three unique destinations in visit order', () => {
    recordRecentlyViewedDestination('kyoto');
    recordRecentlyViewedDestination('lisbon');
    recordRecentlyViewedDestination('ubud');
    recordRecentlyViewedDestination('kyoto');
    recordRecentlyViewedDestination('marrakech');

    expect(getRecentlyViewedDestinationSlugs()).toEqual(['marrakech', 'kyoto', 'ubud']);
  });

  it('ignores malformed stored values', () => {
    localStorage.setItem('tripmate_recent_destinations', '{bad json');
    expect(getRecentlyViewedDestinationSlugs()).toEqual([]);
  });
});

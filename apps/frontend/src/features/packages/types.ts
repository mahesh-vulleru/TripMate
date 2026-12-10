import type { DestinationCategory } from '@/features/explore/types';

export interface TravelPackage {
  id: string;
  title: string;
  slug: string;
  destinationSlugs: string[];
  destinations: string[];
  description: string;
  duration: string;
  durationDays: number;
  price: number;
  currency: string;
  category: DestinationCategory;
  imageUrl: string;
  highlights: string[];
  includedServices: string[];
  featured: boolean;
}

export type PackageSort = 'featured' | 'price-low' | 'price-high' | 'duration';

export interface PackageQuery {
  search?: string;
  category?: DestinationCategory;
  minPrice?: number;
  maxPrice?: number;
  sort?: PackageSort;
  page?: number;
  limit?: number;
}

export interface PackageListResponse {
  data: { items: TravelPackage[]; filters: { categories: DestinationCategory[] } };
  pagination: { page: number; limit: number; total: number; totalPages: number; hasMore: boolean };
}

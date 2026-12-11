export type DestinationCategory =
  | 'cultural'
  | 'coastal'
  | 'mountain'
  | 'city'
  | 'wellness'
  | 'adventure';

export type DestinationType = 'city' | 'island' | 'mountain' | 'coastal' | 'heritage' | 'nature';
export type DestinationBudget = 'budget' | 'moderate' | 'premium';
export type DestinationSort = 'popularity' | 'price-low' | 'price-high' | 'rating';

export interface Destination {
  id: string;
  name: string;
  slug: string;
  country: string;
  location: string;
  description: string;
  category: DestinationCategory;
  type: DestinationType;
  budget: DestinationBudget;
  startingPrice: number;
  currency: string;
  rating: number;
  reviewCount: number;
  popularity: number;
  imageUrl: string;
  gallery: string[];
  highlights: string[];
  bestTimeToVisit: string;
  idealDuration: string;
  featured?: boolean | null;
  createdAt?: string | null;
}

export interface DestinationFilters {
  countries: string[];
  locations?: string[];
}

export interface DestinationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface DestinationListData {
  items: Destination[];
  filters: DestinationFilters;
}

export interface DestinationQuery {
  search?: string;
  country?: string;
  location?: string;
  featured?: 'true' | 'false';
  category?: DestinationCategory;
  budget?: DestinationBudget;
  type?: DestinationType;
  sort?: DestinationSort;
  page?: number;
  limit?: number;
}

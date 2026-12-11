import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type {
  DestinationBudget,
  DestinationCategory,
  DestinationSort,
  DestinationType,
} from './types';

export interface DestinationFilterValues {
  search: string;
  country: string;
  location: string;
  featured: 'true' | 'false' | '';
  category: DestinationCategory | '';
  budget: DestinationBudget | '';
  type: DestinationType | '';
  sort: DestinationSort;
}

interface DestinationFiltersProps {
  values: DestinationFilterValues;
  countries: string[];
  locations?: string[];
  onChange: (key: keyof DestinationFilterValues, value: string) => void;
  onReset: () => void;
}

const selectClassName =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function DestinationFilters({
  values,
  countries,
  locations = [],
  onChange,
  onReset,
}: DestinationFiltersProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="relative block">
          <span className="sr-only">Search destinations</span>
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={values.search}
            onChange={(event) => onChange('search', event.target.value)}
            placeholder="Search destination name"
            className="pl-9 pr-10"
          />
          {values.search && (
            <button
              type="button"
              aria-label="Clear destination search"
              onClick={() => onChange('search', '')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </label>

        <label>
          <span className="sr-only">City</span>
          <select aria-label="City" value={values.location} onChange={(event) => onChange('location', event.target.value)} className={selectClassName}>
            <option value="">All cities</option>
            {locations.map((location) => <option key={location} value={location}>{location}</option>)}
          </select>
        </label>

        <label>
          <span className="sr-only">Featured status</span>
          <select aria-label="Featured status" value={values.featured} onChange={(event) => onChange('featured', event.target.value)} className={selectClassName}>
            <option value="">All statuses</option>
            <option value="true">Featured</option>
            <option value="false">Not featured</option>
          </select>
        </label>

        <label>
          <span className="sr-only">Country</span>
          <select
            aria-label="Country"
            value={values.country}
            onChange={(event) => onChange('country', event.target.value)}
            className={selectClassName}
          >
            <option value="">All countries</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Travel category</span>
          <select
            aria-label="Travel category"
            value={values.category}
            onChange={(event) => onChange('category', event.target.value)}
            className={selectClassName}
          >
            <option value="">All categories</option>
            <option value="cultural">Cultural</option>
            <option value="coastal">Coastal</option>
            <option value="mountain">Mountain</option>
            <option value="city">City breaks</option>
            <option value="wellness">Wellness</option>
            <option value="adventure">Adventure</option>
          </select>
        </label>

        <label>
          <span className="sr-only">Budget</span>
          <select
            aria-label="Budget"
            value={values.budget}
            onChange={(event) => onChange('budget', event.target.value)}
            className={selectClassName}
          >
            <option value="">Any budget</option>
            <option value="budget">Budget</option>
            <option value="moderate">Moderate</option>
            <option value="premium">Premium</option>
          </select>
        </label>

        <label>
          <span className="sr-only">Destination type</span>
          <select
            aria-label="Destination type"
            value={values.type}
            onChange={(event) => onChange('type', event.target.value)}
            className={selectClassName}
          >
            <option value="">All types</option>
            <option value="city">City</option>
            <option value="island">Island</option>
            <option value="mountain">Mountain</option>
            <option value="coastal">Coastal</option>
            <option value="heritage">Heritage</option>
            <option value="nature">Nature</option>
          </select>
        </label>

        <label>
          <span className="sr-only">Sort destinations</span>
          <select
            aria-label="Sort destinations"
            value={values.sort}
            onChange={(event) => onChange('sort', event.target.value)}
            className={selectClassName}
          >
            <option value="popularity">Most popular</option>
            <option value="rating">Highest rated</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
      </div>

      <div className="mt-3 flex justify-end">
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset filters
        </Button>
      </div>
    </div>
  );
}

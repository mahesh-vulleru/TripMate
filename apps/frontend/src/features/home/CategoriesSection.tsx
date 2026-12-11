import { TRAVEL_CATEGORIES } from './homeData';
import { cn } from '@/lib/utils';

interface CategoriesSectionProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoriesSection({
  selectedCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  return (
    <section id="travel-categories" aria-label="Travel categories" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-charcoal-900">Browse by Travel Style</h2>
          <p className="text-sm text-muted-foreground">
            Filter destinations by the kind of journey you want next.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {TRAVEL_CATEGORIES.map((category) => {
            const active = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors border',
                  active
                    ? 'bg-primary text-charcoal-900 border-primary'
                    : 'bg-card text-foreground border-border hover:bg-secondary'
                )}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

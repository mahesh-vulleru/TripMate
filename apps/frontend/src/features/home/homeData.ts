export interface DestinationItem {
  id: string;
  name: string;
  country: string;
  category: string;
  priceFrom: string;
  rating: number;
  imageUrl: string;
  featured?: boolean;
}

export interface TravelPackageItem {
  id: string;
  title: string;
  duration: string;
  location: string;
  price: string;
  highlights: string[];
  imageUrl: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  trip: string;
}

export const TRAVEL_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'coastal', label: 'Coastal' },
  { id: 'mountain', label: 'Mountain' },
  { id: 'city', label: 'City Breaks' },
  { id: 'wellness', label: 'Wellness' },
] as const;

export const FEATURED_DESTINATIONS: DestinationItem[] = [
  {
    id: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    category: 'cultural',
    priceFrom: '$1,180',
    rating: 4.9,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'amalfi',
    name: 'Amalfi Coast',
    country: 'Italy',
    category: 'coastal',
    priceFrom: '$1,450',
    rating: 4.8,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'zermatt',
    name: 'Zermatt',
    country: 'Switzerland',
    category: 'mountain',
    priceFrom: '$1,620',
    rating: 4.9,
    featured: true,
    imageUrl:
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'lisbon',
    name: 'Lisbon',
    country: 'Portugal',
    category: 'city',
    priceFrom: '$890',
    rating: 4.7,
    imageUrl:
      'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ubud',
    name: 'Ubud',
    country: 'Indonesia',
    category: 'wellness',
    priceFrom: '$960',
    rating: 4.8,
    imageUrl:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'reykjavik',
    name: 'Reykjavik',
    country: 'Iceland',
    category: 'mountain',
    priceFrom: '$1,540',
    rating: 4.9,
    imageUrl:
      'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=900&q=80',
  },
];

export const TRAVEL_PACKAGES: TravelPackageItem[] = [
  {
    id: 'pkg-japan',
    title: '10-Day Japan Cultural Trail',
    duration: '10 Days / 9 Nights',
    location: 'Tokyo • Kyoto • Osaka',
    price: '$3,450',
    highlights: ['Boutique Ryokan stays', 'JR Rail Pass included', 'Guided tea ceremony'],
    imageUrl:
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'pkg-med',
    title: '7-Day Mediterranean Escape',
    duration: '7 Days / 6 Nights',
    location: 'Lisbon • Sintra • Algarve',
    price: '$2,190',
    highlights: ['Coastal cliffside hotels', 'Private airport transfers', 'Curated food tour'],
    imageUrl:
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'pkg-alps',
    title: '6-Day Alpine Wellness Retreat',
    duration: '6 Days / 5 Nights',
    location: 'Zermatt • St. Moritz',
    price: '$2,890',
    highlights: ['Panoramic Glacier Express', 'Thermal spa access', 'Mountain chalet dining'],
    imageUrl:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-1',
    name: 'Elena Vance',
    role: 'Solo Traveler',
    trip: 'Kyoto Autumn Escape',
    quote:
      'TripMate kept my entire itinerary, transfers, and boutique stays organized in one calm workspace.',
  },
  {
    id: 't-2',
    name: 'Marcus & Sofia Chen',
    role: 'Couple Getaway',
    trip: 'Amalfi Coast Roadtrip',
    quote:
      'Every recommendation felt thoughtfully curated. We spent zero time stressing over logistics.',
  },
  {
    id: 't-3',
    name: 'Priya Nair',
    role: 'Design Director',
    trip: 'Lisbon City Break',
    quote:
      'Clean, fast, and genuinely pleasant to use. Planning our group trip took less than an hour.',
  },
];

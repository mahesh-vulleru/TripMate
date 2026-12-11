import { TravelPackage, type ITravelPackage } from '../../models/TravelPackage.js';

type SeedPackage = Omit<ITravelPackage, 'createdAt' | 'updatedAt'>;

export const TRAVEL_PACKAGE_SEED_DATA: SeedPackage[] = [
  {
    title: '10-Day Japan Cultural Trail', slug: 'japan-cultural-trail',
    destinationSlugs: ['tokyo', 'kyoto', 'osaka'], destinations: ['Tokyo', 'Kyoto', 'Osaka'],
    description: 'A thoughtful journey through Japan’s lively capitals, temple gardens, and enduring traditions.',
    duration: '10 Days / 9 Nights', durationDays: 10, price: 3450, currency: 'USD', category: 'cultural',
    imageUrl: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1400&q=85',
    highlights: ['Guided tea ceremony', 'Kyoto temple and garden visits', 'Time to explore Tokyo and Osaka'],
    includedServices: ['Boutique ryokan stays', 'JR Rail Pass', 'Guided tea ceremony'], featured: true,
  },
  {
    title: '7-Day Mediterranean Escape', slug: 'mediterranean-escape',
    destinationSlugs: ['lisbon', 'sintra', 'algarve'], destinations: ['Lisbon', 'Sintra', 'Algarve'],
    description: 'Pair Lisbon’s tiled streets with Sintra palaces and a relaxed Algarve coastline escape.',
    duration: '7 Days / 6 Nights', durationDays: 7, price: 2190, currency: 'USD', category: 'coastal',
    imageUrl: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1400&q=85',
    highlights: ['Lisbon and Sintra cultural stops', 'Algarve coastal time', 'Curated local food experiences'],
    includedServices: ['Coastal cliffside hotels', 'Private airport transfers', 'Curated food tour'], featured: true,
  },
  {
    title: '6-Day Alpine Wellness Retreat', slug: 'alpine-wellness-retreat',
    destinationSlugs: ['zermatt', 'st-moritz'], destinations: ['Zermatt', 'St. Moritz'],
    description: 'A restorative alpine itinerary with scenic rail journeys, mountain air, and welcoming chalet stays.',
    duration: '6 Days / 5 Nights', durationDays: 6, price: 2890, currency: 'USD', category: 'wellness',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=85',
    highlights: ['Glacier Express panoramas', 'Matterhorn mountain views', 'Time to unwind in the Alps'],
    includedServices: ['Panoramic Glacier Express', 'Thermal spa access', 'Mountain chalet dining'], featured: true,
  },
];

export async function seedTravelPackages(): Promise<void> {
  await Promise.all(TRAVEL_PACKAGE_SEED_DATA.map((travelPackage) =>
    TravelPackage.updateOne({ slug: travelPackage.slug }, { $set: travelPackage }, { upsert: true })
  ));
}

import type { DemoLoginInput } from '../auth/auth.schema.js';

export interface DemoTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  dates: string;
  status: 'Upcoming' | 'Completed';
}

export interface ContentManagerOverview {
  totalPublishedGuides: number;
  draftArticles: number;
  pendingReviews: number;
  totalMonthlyViews: number;
  localizationCoveragePercent: number;
}

export interface DestinationGuide {
  id: string;
  title: string;
  slug: string;
  region: string;
  country: string;
  category: 'Adventure' | 'Heritage' | 'Beaches' | 'Hill Stations';
  bestTimeToVisit: string;
  avgBudgetPerDay: number;
  isFeatured: boolean;
  status: 'published' | 'draft' | 'in_review';
  coverImage: string;
  views: number;
  updatedAt: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  author: string;
  status: 'published' | 'in_review' | 'draft' | 'archived';
  readTimeMinutes: number;
  tags: string[];
  seoScore: number;
  languages: string[];
  views: number;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  url: string;
  altText: string;
  photographer: string;
  aspectRatio: '16:9' | '4:3' | '1:1';
  category: string;
  uploadedAt: string;
}

export interface HomepagePromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetRoute: string;
  order: number;
  isActive: boolean;
  scheduledFrom: string;
  scheduledTo: string;
}

export const DEMO_USER_TRIPS: DemoTrip[] = [
  {
    id: 'trip-1',
    title: 'Kyoto Autumn Escape',
    destination: 'Kyoto, Japan',
    startDate: '2027-11-12',
    endDate: '2027-11-19',
    dates: 'Nov 12 – Nov 19',
    status: 'Upcoming',
  },
  {
    id: 'trip-2',
    title: 'Amalfi Coast Roadtrip',
    destination: 'Amalfi Coast, Italy',
    startDate: '2026-06-04',
    endDate: '2026-06-11',
    dates: 'Jun 04 – Jun 11',
    status: 'Completed',
  },
];

export const CONTENT_MANAGER_OVERVIEW: ContentManagerOverview = {
  totalPublishedGuides: 42,
  draftArticles: 18,
  pendingReviews: 7,
  totalMonthlyViews: 1_248_500,
  localizationCoveragePercent: 68,
};

export const DEMO_DESTINATION_GUIDES: DestinationGuide[] = [
  {
    id: 'dg-1',
    title: 'Ladakh: The Land of High Passes',
    slug: 'ladakh-land-of-high-passes',
    region: 'Himalayas',
    country: 'India',
    category: 'Adventure',
    bestTimeToVisit: 'June – September',
    avgBudgetPerDay: 8500,
    isFeatured: true,
    status: 'published',
    coverImage: '/assets/guides/ladakh-hero.webp',
    views: 184320,
    updatedAt: '2026-11-28',
  },
  {
    id: 'dg-2',
    title: 'Hampi: Ruins of the Vijayanagara Empire',
    slug: 'hampi-vijayanagara-ruins',
    region: 'South India',
    country: 'India',
    category: 'Heritage',
    bestTimeToVisit: 'October – February',
    avgBudgetPerDay: 4200,
    isFeatured: true,
    status: 'published',
    coverImage: '/assets/guides/hampi-hero.webp',
    views: 142850,
    updatedAt: '2026-11-15',
  },
  {
    id: 'dg-3',
    title: 'Andaman Islands: Turquoise Waters & Coral Reefs',
    slug: 'andaman-islands-turquoise-waters',
    region: 'Bay of Bengal',
    country: 'India',
    category: 'Beaches',
    bestTimeToVisit: 'November – May',
    avgBudgetPerDay: 9500,
    isFeatured: false,
    status: 'published',
    coverImage: '/assets/guides/andaman-hero.webp',
    views: 98640,
    updatedAt: '2026-10-22',
  },
  {
    id: 'dg-4',
    title: 'Munnar: Tea Gardens & Misty Hills',
    slug: 'munnar-tea-gardens-misty-hills',
    region: 'Western Ghats',
    country: 'India',
    category: 'Hill Stations',
    bestTimeToVisit: 'September – March',
    avgBudgetPerDay: 5800,
    isFeatured: true,
    status: 'published',
    coverImage: '/assets/guides/munnar-hero.webp',
    views: 127410,
    updatedAt: '2026-11-05',
  },
  {
    id: 'dg-5',
    title: 'Rann of Kutch: White Desert Festival',
    slug: 'rann-of-kutch-white-desert',
    region: 'Gujarat',
    country: 'India',
    category: 'Heritage',
    bestTimeToVisit: 'November – February',
    avgBudgetPerDay: 6200,
    isFeatured: false,
    status: 'in_review',
    coverImage: '/assets/guides/kutch-hero.webp',
    views: 0,
    updatedAt: '2026-12-03',
  },
  {
    id: 'dg-6',
    title: 'Spiti Valley: Cold Desert Monasteries',
    slug: 'spiti-valley-cold-desert',
    region: 'Himalayas',
    country: 'India',
    category: 'Adventure',
    bestTimeToVisit: 'May – October',
    avgBudgetPerDay: 7800,
    isFeatured: false,
    status: 'draft',
    coverImage: '/assets/guides/spiti-hero.webp',
    views: 0,
    updatedAt: '2026-12-07',
  },
];

export const DEMO_BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'art-1',
    title: '10 Hidden Waterfalls in the Western Ghats You Must Visit',
    slug: '10-hidden-waterfalls-western-ghats',
    summary: 'Discover lesser-known cascades tucked away in the lush rainforests of the Western Ghats, perfect for monsoon treks and photography.',
    author: 'Arjun Mehta',
    status: 'published',
    readTimeMinutes: 8,
    tags: ['waterfalls', 'trekking', 'monsoon', 'western-ghats', 'nature'],
    seoScore: 92,
    languages: ['EN', 'HI', 'TE'],
    views: 45230,
    updatedAt: '2026-11-20',
  },
  {
    id: 'art-2',
    title: 'Solo Travel Safety Guide for Women in India',
    slug: 'solo-travel-safety-women-india',
    summary: 'Practical tips, trusted resources, and real stories to help women explore India confidently and safely on their own terms.',
    author: 'Priya Sharma',
    status: 'published',
    readTimeMinutes: 12,
    tags: ['solo-travel', 'safety', 'women-travelers', 'tips', 'india'],
    seoScore: 88,
    languages: ['EN', 'HI', 'TA', 'BN'],
    views: 67890,
    updatedAt: '2026-11-12',
  },
  {
    id: 'art-3',
    title: 'Ultimate 7-Day Kerala Backwaters Itinerary',
    slug: '7-day-kerala-backwaters-itinerary',
    summary: 'A day-by-day plan covering Alleppey houseboats, Kumarakom bird sanctuary, Kochi heritage walks, and authentic Ayurvedic experiences.',
    author: 'Rahul Nair',
    status: 'in_review',
    readTimeMinutes: 10,
    tags: ['kerala', 'backwaters', 'itinerary', 'houseboat', 'ayurveda'],
    seoScore: 85,
    languages: ['EN', 'ML', 'HI'],
    views: 0,
    updatedAt: '2026-12-04',
  },
  {
    id: 'art-4',
    title: 'Budget Backpacking Across Rajasthan: Forts, Food & Festivals',
    slug: 'budget-backpacking-rajasthan-forts-food-festivals',
    summary: 'How to explore the Land of Kings on a shoestring — covering Jaipur, Jodhpur, Udaipur, and Pushkar with local transport and dhaba meals.',
    author: 'Simran Kaur',
    status: 'draft',
    readTimeMinutes: 15,
    tags: ['rajasthan', 'budget-travel', 'backpacking', 'forts', 'festivals'],
    seoScore: 79,
    languages: ['EN', 'HI'],
    views: 0,
    updatedAt: '2026-12-06',
  },
  {
    id: 'art-5',
    title: 'Monsoon Magic: Why Meghalaya Should Be Your Next Rainy Escape',
    slug: 'monsoon-magic-meghalaya-rainy-escape',
    summary: 'Living root bridges, cloud-kissed valleys, and the wettest place on Earth — experience Meghalaya at its most dramatic.',
    author: 'Arjun Mehta',
    status: 'published',
    readTimeMinutes: 7,
    tags: ['meghalaya', 'monsoon', 'root-bridges', 'cherrapunji', 'nature'],
    seoScore: 90,
    languages: ['EN', 'HI', 'BN'],
    views: 38560,
    updatedAt: '2026-10-30',
  },
  {
    id: 'art-6',
    title: 'Archived: 2023 Goa Carnival Coverage',
    slug: '2023-goa-carnival-coverage',
    summary: 'Retrospective coverage of the 2023 Goa Carnival parade, music stages, and street food scene. Archived for reference.',
    author: 'Maria Fernandes',
    status: 'archived',
    readTimeMinutes: 5,
    tags: ['goa', 'carnival', 'events', 'archive', '2023'],
    seoScore: 45,
    languages: ['EN'],
    views: 12340,
    updatedAt: '2023-02-15',
  },
];

export const DEMO_MEDIA_ASSETS: MediaAsset[] = [
  {
    id: 'med-1',
    fileName: 'ladakh-pangong-sunrise.webp',
    url: '/cdn/media/ladakh-pangong-sunrise.webp',
    altText: 'Pangong Tso lake at sunrise with mountains reflected in turquoise water',
    photographer: 'Tenzin Norbu',
    aspectRatio: '16:9',
    category: 'Destination Hero',
    uploadedAt: '2026-11-25',
  },
  {
    id: 'med-2',
    fileName: 'hampi-vittala-temple-stone-chariot.jpg',
    url: '/cdn/media/hampi-vittala-temple-stone-chariot.jpg',
    altText: 'The iconic stone chariot at Vittala Temple complex in Hampi',
    photographer: 'Arun Kumar',
    aspectRatio: '4:3',
    category: 'Heritage Architecture',
    uploadedAt: '2026-11-10',
  },
  {
    id: 'med-3',
    fileName: 'andaman-radhanagar-beach-aerial.webp',
    url: '/cdn/media/andaman-radhanagar-beach-aerial.webp',
    altText: 'Aerial view of Radhanagar Beach with white sand and crystal clear water',
    photographer: 'Deepika Rao',
    aspectRatio: '16:9',
    category: 'Beach Landscape',
    uploadedAt: '2026-10-18',
  },
  {
    id: 'med-4',
    fileName: 'munnar-tea-plantation-mist.jpg',
    url: '/cdn/media/munnar-tea-plantation-mist.jpg',
    altText: 'Rolling tea gardens of Munnar shrouded in morning mist',
    photographer: 'Karthik Iyer',
    aspectRatio: '4:3',
    category: 'Hill Station',
    uploadedAt: '2026-11-02',
  },
  {
    id: 'med-5',
    fileName: 'kutch-rann-utsav-night.webp',
    url: '/cdn/media/kutch-rann-utsav-night.webp',
    altText: 'Rann Utsav cultural festival at night with lit tents and folk performers',
    photographer: 'Mehul Patel',
    aspectRatio: '16:9',
    category: 'Cultural Festival',
    uploadedAt: '2026-12-01',
  },
  {
    id: 'med-6',
    fileName: 'spiti-key-monastery-square.webp',
    url: '/cdn/media/spiti-key-monastery-square.webp',
    altText: 'Key Monastery perched on a hilltop in Spiti Valley, square crop for social',
    photographer: 'Sonam Dorje',
    aspectRatio: '1:1',
    category: 'Monastery',
    uploadedAt: '2026-12-05',
  },
];

export const DEMO_HOMEPAGE_PROMO_BANNERS: HomepagePromoBanner[] = [
  {
    id: 'ban-1',
    title: 'Discover Ladakh This Summer',
    subtitle: 'High-altitude adventures, monasteries & starlit camps await',
    ctaLabel: 'Explore Ladakh Guide',
    targetRoute: '/guides/ladakh-land-of-high-passes',
    order: 1,
    isActive: true,
    scheduledFrom: '2026-05-01',
    scheduledTo: '2026-09-30',
  },
  {
    id: 'ban-2',
    title: 'Monsoon Getaways in the Western Ghats',
    subtitle: 'Waterfalls, misty trails & biodiversity hotspots at their peak',
    ctaLabel: 'View Monsoon Specials',
    targetRoute: '/collections/monsoon-getaways',
    order: 2,
    isActive: true,
    scheduledFrom: '2026-06-01',
    scheduledTo: '2026-09-30',
  },
  {
    id: 'ban-3',
    title: 'Rann Utsav: Culture Under the Full Moon',
    subtitle: 'Folk music, craft villages & white desert camping in Gujarat',
    ctaLabel: 'Book Your Experience',
    targetRoute: '/guides/rann-of-kutch-white-desert',
    order: 3,
    isActive: true,
    scheduledFrom: '2026-11-01',
    scheduledTo: '2026-02-28',
  },
  {
    id: 'ban-4',
    title: 'Winter Wellness Retreats in Kerala',
    subtitle: 'Ayurveda, backwaters & coconut groves for mind-body renewal',
    ctaLabel: 'Find Retreats',
    targetRoute: '/collections/kerala-wellness',
    order: 4,
    isActive: false,
    scheduledFrom: '2026-12-15',
    scheduledTo: '2027-03-15',
  },
];

export const DEMO_SAMPLE_DATA: Record<DemoLoginInput['role'], Record<string, unknown>> = {
  user: {
    trips: DEMO_USER_TRIPS,
    itineraries: [
      { id: 'it-1', day: 'Day 1', activity: 'Fushimi Inari Sunrise Walk & Tea Ceremony' },
      { id: 'it-2', day: 'Day 2', activity: 'Arashiyama Bamboo Grove & River Cruise' },
    ],
    bookings: [
      { id: 'bk-1', item: 'Ryokan Kamo Riverside (4 nights)', status: 'Confirmed', amount: '$920' },
      { id: 'bk-2', item: 'JR Kansai Area Pass', status: 'Confirmed', amount: '$68' },
    ],
    expenses: [
      { id: 'ex-1', category: 'Accommodation', amount: 920 },
      { id: 'ex-2', category: 'Transport', amount: 185 },
      { id: 'ex-3', category: 'Dining', amount: 240 },
    ],
  },
  admin: {
    users: [
      { id: 'u-1', name: 'Elena Vance', role: 'user', status: 'Active' },
      { id: 'u-2', name: 'Nordic Stays Co.', role: 'hotel_partner', status: 'Verified' },
      { id: 'u-3', name: 'Alpine Transfers', role: 'transport_partner', status: 'Pending' },
    ],
    destinations: [
      { id: 'dest-1', name: 'Kyoto, Japan', listings: 142, status: 'Featured' },
      { id: 'dest-2', name: 'Reykjavik, Iceland', listings: 89, status: 'Active' },
    ],
    bookingStats: { totalBookings: 12480, monthlyGrowth: '+14.2%', activeTrips: 1840 },
    revenueAnalytics: { grossVolume: '$2.48M', netCommission: '$312K', avgOrderValue: '$415' },
  },
  hotel_partner: {
    properties: [
      { id: 'prop-1', name: 'Solstice Boutique Hotel', location: 'Lisbon', rating: 4.9 },
      { id: 'prop-2', name: 'Casa Verde Villas', location: 'Sintra', rating: 4.7 },
    ],
    rooms: [
      { id: 'rm-1', type: 'Deluxe Terrace Suite', available: 6, rate: '$240/night' },
      { id: 'rm-2', type: 'Garden Studio', available: 11, rate: '$155/night' },
    ],
    reservations: [
      { id: 'res-1', guest: 'Marcus Chen', checkIn: '2026-12-18', nights: 3, status: 'Confirmed' },
      { id: 'res-2', guest: 'Sofia Lindqvist', checkIn: '2026-12-20', nights: 5, status: 'Pending' },
    ],
    revenueSummaries: { monthlyRevenue: '$48,900', occupancyRate: '84%', avgDailyRate: '$198' },
  },
  transport_partner: {
    vehicles: [
      { id: 'veh-1', model: 'Mercedes Sprinter VIP', plate: 'TM-4021', capacity: 12, status: 'Active' },
      { id: 'veh-2', model: 'Tesla Model Y Transfer', plate: 'TM-8810', capacity: 4, status: 'Active' },
    ],
    drivers: [
      { id: 'drv-1', name: 'Mateo Silva', rating: 4.95, status: 'On Duty' },
      { id: 'drv-2', name: 'Hannah Weber', rating: 4.88, status: 'Available' },
    ],
    schedules: [
      { id: 'sch-1', route: 'Airport (LIS) → City Center', departure: '09:30', vehicle: 'TM-4021' },
      { id: 'sch-2', route: 'City Center → Sintra', departure: '13:00', vehicle: 'TM-8810' },
    ],
    transportBookings: [
      { id: 'tb-1', passenger: 'Liam O\'Connor', route: 'LIS → City Center', status: 'Scheduled' },
    ],
  },
  travel_agent: {
    customers: [
      { id: 'cust-1', name: 'Priya Nair', tier: 'VIP', activeTrips: 2 },
      { id: 'cust-2', name: 'David & Claire Kim', tier: 'Standard', activeTrips: 1 },
    ],
    travelPackages: [
      { id: 'pkg-1', title: '10-Day Japan Cultural Trail', price: '$3,450', bookings: 18 },
      { id: 'pkg-2', title: '7-Day Nordic Fjords Explorer', price: '$2,890', bookings: 11 },
    ],
    itineraries: [
      { id: 'ag-it-1', client: 'Priya Nair', destination: 'Tokyo & Kyoto', status: 'Drafting' },
    ],
    reservations: [
      { id: 'ag-res-1', client: 'David & Claire Kim', package: 'Nordic Fjords', status: 'Confirmed' },
    ],
  },
  customer_support: {
    supportTickets: [
      { id: 'tkt-101', subject: 'Flight delay rebooking assistance', priority: 'High', status: 'Open' },
      { id: 'tkt-102', subject: 'Invoice copy request', priority: 'Low', status: 'Resolved' },
    ],
    customerConversations: [
      { id: 'conv-1', customer: 'Nadia Patel', lastMessage: 'Thank you for updating my check-in!', channel: 'Live Chat' },
    ],
    refundRequests: [
      { id: 'ref-1', bookingId: 'BK-9921', amount: '$320', reason: 'Weather cancellation', status: 'Pending Review' },
    ],
    complaintRecords: [
      { id: 'cmp-1', category: 'Transfer Delay', severity: 'Medium', resolution: 'Voucher issued' },
    ],
  },
  content_manager: {
    overview: CONTENT_MANAGER_OVERVIEW,
    destinationGuides: DEMO_DESTINATION_GUIDES,
    blogArticles: DEMO_BLOG_ARTICLES,
    mediaAssets: DEMO_MEDIA_ASSETS,
    homepagePromoBanners: DEMO_HOMEPAGE_PROMO_BANNERS,
  },
};
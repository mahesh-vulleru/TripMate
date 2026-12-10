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
      { id: 'tb-1', passenger: 'Liam O’Connor', route: 'LIS → City Center', status: 'Scheduled' },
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
    destinationContent: [
      { id: 'dc-1', destination: 'Marrakech, Morocco', status: 'Published', updatedAt: '2026-12-01' },
      { id: 'dc-2', destination: 'Queenstown, NZ', status: 'In Review', updatedAt: '2026-12-08' },
    ],
    blogArticles: [
      { id: 'art-1', title: 'Top 10 Hidden Cafes in Lisbon', views: '14.2K', status: 'Published' },
      { id: 'art-2', title: 'Winter Packing Guide for Lapland', views: '—', status: 'Draft' },
    ],
    media: [
      { id: 'med-1', name: 'kyoto-autumn-hero.webp', dimensions: '1920x1080', size: '420 KB' },
      { id: 'med-2', name: 'amalfi-coast-sunset.jpg', dimensions: '1600x900', size: '380 KB' },
    ],
    publishingSchedules: [
      { id: 'pub-1', title: 'Winter Packing Guide for Lapland', scheduledFor: '2026-12-15 09:00 UTC' },
    ],
  },
};

export type HotelCategory =
  | 'Heritage House'
  | 'Hillside Retreat'
  | 'Forest Sanctuary'
  | 'Coastal Villa'
  | 'Palace Haveli'
  | 'Boutique Hotel';

export interface Destination {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  region: string;
  tagline: string;
  description: string;
  coverImage: string;
  featured: boolean;
  bestSeason: string;
}

export interface RoomType {
  id: number;
  documentId: string;
  hotelId: number;
  name: string;
  description: string;
  image: string;
  maxOccupancy: number;
  bedConfiguration: string;
  roomSizeSqM: number;
  amenities: string[];
  basePrice: number;
  totalInventory: number;
}

export interface Review {
  id: number;
  hotelId: number;
  guestName: string;
  originCity: string;
  rating: number;
  title: string;
  content: string;
  reviewDate: string;
}

export interface Hotel {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  description: string;
  editorialNote: string;
  destinationId: number;
  destinationName: string;
  destinationSlug: string;
  address: string;
  coordinatesLabel: string;
  mainImage: string;
  gallery: string[];
  amenities: string[];
  category: HotelCategory;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  featured: boolean;
  offerLabel?: string;
  isSampleData: boolean;
}

export interface HotelWithComputed extends Hotel {
  startingPrice: number;
  reviewCount: number;
  averageRating: number | null;
  rooms?: Array<RoomType & { availableRooms: number }>;
  reviews?: Review[];
  totalAvailableRooms?: number;
}

export interface Booking {
  id: number;
  bookingReference: string;
  hotelId: number;
  hotelName: string;
  hotelSlug: string;
  hotelAddress: string;
  hotelImage: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  roomId: number;
  roomName: string;
  roomBedConfiguration: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests: string;
  pricePerNight: number;
  subtotal: number;
  taxesAndFees: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface ContactInquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PropertyInquiry {
  id: number;
  propertyName: string;
  destination: string;
  contactName: string;
  email: string;
  roomCount: number;
  note: string;
  createdAt: string;
}

export interface EditorialStory {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  destinationSlug: string;
  hotelSlug: string;
  image: string;
  readTime: string;
}

export interface SiteSettings {
  brandName: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  editorialStories: EditorialStory[];
  contactInfo: {
    email: string;
    phone: string;
    officeAddress: string;
    conciergeHours: string;
  };
  socialLinks: Array<{ label: string; href: string }>;
  sampleDataNotice: string;
}

export interface DatabaseState {
  destinations: Destination[];
  hotels: Hotel[];
  roomTypes: RoomType[];
  reviews: Review[];
  bookings: Booking[];
  contactInquiries: ContactInquiry[];
  propertyInquiries: PropertyInquiry[];
  newsletterEmails: string[];
  siteSettings: SiteSettings;
}

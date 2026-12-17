export type HotelCategory =
  | 'Heritage House'
  | 'Hillside Retreat'
  | 'Forest Sanctuary'
  | 'Coastal Villa'
  | 'Palace Haveli'
  | 'Boutique Hotel';

export interface StrapiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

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
  hotelCount?: number;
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
  availableRooms: number;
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
  startingPrice: number;
  reviewCount: number;
  averageRating: number | null;
  rooms?: RoomType[];
  reviews?: Review[];
}

export interface BookingPayload {
  roomId: number;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
}

export interface BookingRecord {
  id: number;
  bookingReference: string;
  hotelName: string;
  hotelSlug: string;
  hotelAddress: string;
  roomName: string;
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
}

export interface ContactInquiryPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}

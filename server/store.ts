import fs from 'fs';
import path from 'path';
import { createSeedData } from './seed';
import type {
  Booking,
  ContactInquiry,
  DatabaseState,
  HotelWithComputed,
  PropertyInquiry,
  RoomType,
} from './types';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_FILE = path.resolve(DATA_DIR, 'stayora-db.json');

// Strict path confinement check
if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database file path configuration');
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDatabase(): DatabaseState {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseState;
    if (!parsed.hotels || !parsed.destinations || !parsed.roomTypes) {
      throw new Error('Corrupt DB structure');
    }
    return parsed;
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export function saveDatabase(state: DatabaseState): void {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf8');
}

export function todayISODate(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    .toISOString()
    .slice(0, 10);
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function enumerateNights(checkIn: string, checkOut: string): string[] {
  if (!isValidISODate(checkIn) || !isValidISODate(checkOut)) return [];
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  let cursor = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  if (end <= cursor) return [];

  const nights: string[] = [];
  const maxNights = 31;
  while (cursor < end && nights.length < maxNights) {
    nights.push(new Date(cursor).toISOString().slice(0, 10));
    cursor += 86400000;
  }
  return nights;
}

export function calculateAvailableRoomsForRange(
  state: DatabaseState,
  room: RoomType,
  checkIn?: string,
  checkOut?: string
): number {
  if (!checkIn || !checkOut) {
    return room.totalInventory;
  }
  const nights = enumerateNights(checkIn, checkOut);
  if (nights.length === 0) {
    return room.totalInventory;
  }

  const confirmedForRoom = state.bookings.filter(
    (b) => b.status === 'confirmed' && b.roomId === room.id
  );

  let peakBooked = 0;
  for (const night of nights) {
    let nightBooked = 0;
    for (const b of confirmedForRoom) {
      if (b.checkIn <= night && night < b.checkOut) {
        nightBooked += b.roomsCount;
      }
    }
    if (nightBooked > peakBooked) {
      peakBooked = nightBooked;
    }
  }

  return Math.max(0, room.totalInventory - peakBooked);
}

export function enrichHotel(
  state: DatabaseState,
  hotelId: number,
  checkIn?: string,
  checkOut?: string,
  includeDetails = false
): HotelWithComputed | null {
  const hotel = state.hotels.find((h) => h.id === hotelId);
  if (!hotel) return null;

  const hotelRooms = state.roomTypes.filter((r) => r.hotelId === hotel.id);
  const hotelReviews = state.reviews
    .filter((rv) => rv.hotelId === hotel.id)
    .sort((a, b) => b.reviewDate.localeCompare(a.reviewDate));

  const startingPrice = hotelRooms.length
    ? Math.min(...hotelRooms.map((r) => r.basePrice))
    : 0;

  const reviewCount = hotelReviews.length;
  const averageRating =
    reviewCount > 0
      ? Math.round(
          (hotelReviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount) * 10
        ) / 10
      : null;

  const roomsWithAvailability = hotelRooms.map((r) => ({
    ...r,
    availableRooms: calculateAvailableRoomsForRange(state, r, checkIn, checkOut),
  }));

  const totalAvailableRooms = roomsWithAvailability.reduce(
    (sum, r) => sum + r.availableRooms,
    0
  );

  return {
    ...hotel,
    startingPrice,
    reviewCount,
    averageRating,
    totalAvailableRooms,
    ...(includeDetails
      ? {
          rooms: roomsWithAvailability,
          reviews: hotelReviews,
        }
      : {}),
  };
}

export interface CreateBookingInput {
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

export class BookingValidationError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function createBookingRecord(
  input: CreateBookingInput,
  taxRate = 0.18
): Booking {
  const state = loadDatabase();

  const room = state.roomTypes.find((r) => r.id === Number(input.roomId));
  if (!room) {
    throw new BookingValidationError(404, 'NotFoundError', 'Selected room category was not found.');
  }

  const hotel = state.hotels.find((h) => h.id === room.hotelId);
  if (!hotel) {
    throw new BookingValidationError(404, 'NotFoundError', 'Associated property was not found.');
  }

  const checkIn = String(input.checkIn || '').trim();
  const checkOut = String(input.checkOut || '').trim();
  if (!isValidISODate(checkIn) || !isValidISODate(checkOut)) {
    throw new BookingValidationError(400, 'ValidationError', 'Check-in and check-out must be valid dates.');
  }

  const today = todayISODate();
  if (checkIn < today) {
    throw new BookingValidationError(
      400,
      'ValidationError',
      'Check-in date cannot be earlier than today.'
    );
  }

  const nightsList = enumerateNights(checkIn, checkOut);
  if (nightsList.length === 0) {
    throw new BookingValidationError(
      400,
      'ValidationError',
      'Check-out date must be at least one night after check-in.'
    );
  }
  if (nightsList.length > 30) {
    throw new BookingValidationError(
      400,
      'ValidationError',
      'Single online reservations cannot exceed 30 nights. Please contact our concierge.'
    );
  }

  const adults = Number(input.adults);
  const children = Number(input.children || 0);
  const roomsCount = Number(input.roomsCount || 1);

  if (!Number.isInteger(adults) || adults < 1 || adults > 20) {
    throw new BookingValidationError(400, 'ValidationError', 'At least 1 adult guest is required.');
  }
  if (!Number.isInteger(children) || children < 0 || children > 20) {
    throw new BookingValidationError(400, 'ValidationError', 'Invalid number of children.');
  }
  if (!Number.isInteger(roomsCount) || roomsCount < 1 || roomsCount > 10) {
    throw new BookingValidationError(400, 'ValidationError', 'At least 1 room must be selected.');
  }

  const totalGuests = adults + children;
  const maxAllowedGuests = room.maxOccupancy * roomsCount;
  if (totalGuests > maxAllowedGuests) {
    throw new BookingValidationError(
      400,
      'CapacityExceededError',
      `${room.name} accommodates up to ${room.maxOccupancy} guests per room (${maxAllowedGuests} total for ${roomsCount} room${roomsCount > 1 ? 's' : ''}).`
    );
  }

  const guestName = String(input.guestName || '').trim();
  const guestEmail = String(input.guestEmail || '').trim().toLowerCase();
  const guestPhone = String(input.guestPhone || '').trim();
  const specialRequests = String(input.specialRequests || '').trim().slice(0, 600);

  if (guestName.length < 2 || guestName.length > 120) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter a valid full name.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(guestEmail)) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter a valid email address.');
  }
  if (!/^[+\d\s().-]{7,24}$/.test(guestPhone)) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter a valid phone number.');
  }

  // Server-authoritative inventory overlap validation
  const availableRooms = calculateAvailableRoomsForRange(state, room, checkIn, checkOut);
  if (availableRooms < roomsCount) {
    throw new BookingValidationError(
      409,
      'AvailabilityConflictError',
      availableRooms === 0
        ? `${room.name} is fully reserved for ${checkIn} to ${checkOut}. Please select alternative dates or another room category.`
        : `Only ${availableRooms} ${room.name} unit${availableRooms === 1 ? '' : 's'} remain for ${checkIn} to ${checkOut}.`
    );
  }

  const nights = nightsList.length;
  const subtotal = room.basePrice * nights * roomsCount;
  const taxesAndFees = Math.round(subtotal * taxRate);
  const totalPrice = subtotal + taxesAndFees;

  const nextId = state.bookings.reduce((max, b) => Math.max(max, b.id), 0) + 1;
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const bookingReference = `STY-${new Date().getUTCFullYear()}-${nextId}${randomSuffix}`.slice(0, 14);

  const newBooking: Booking = {
    id: nextId,
    bookingReference,
    hotelId: hotel.id,
    hotelName: hotel.name,
    hotelSlug: hotel.slug,
    hotelAddress: hotel.address,
    hotelImage: hotel.mainImage,
    checkInTime: hotel.checkInTime,
    checkOutTime: hotel.checkOutTime,
    cancellationPolicy: hotel.cancellationPolicy,
    roomId: room.id,
    roomName: room.name,
    roomBedConfiguration: room.bedConfiguration,
    checkIn,
    checkOut,
    nights,
    adults,
    children,
    roomsCount,
    guestName,
    guestEmail,
    guestPhone,
    specialRequests,
    pricePerNight: room.basePrice,
    subtotal,
    taxesAndFees,
    totalPrice,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  state.bookings.push(newBooking);
  saveDatabase(state);
  return newBooking;
}

export function createContactInquiryRecord(input: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}): ContactInquiry {
  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const phone = String(input.phone || '').trim();
  const subject = String(input.subject || 'General Inquiry').trim().slice(0, 140);
  const message = String(input.message || '').trim();

  if (name.length < 2 || name.length > 120) {
    throw new BookingValidationError(400, 'ValidationError', 'Please provide your name.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new BookingValidationError(400, 'ValidationError', 'Please provide a valid email address.');
  }
  if (message.length < 10 || message.length > 2000) {
    throw new BookingValidationError(
      400,
      'ValidationError',
      'Please enter a message of at least 10 characters.'
    );
  }

  const state = loadDatabase();
  const nextId = state.contactInquiries.reduce((m, c) => Math.max(m, c.id), 0) + 1;
  const record: ContactInquiry = {
    id: nextId,
    name,
    email,
    phone,
    subject,
    message,
    createdAt: new Date().toISOString(),
  };
  state.contactInquiries.push(record);
  saveDatabase(state);
  return record;
}

export function createPropertyInquiryRecord(input: {
  propertyName: string;
  destination: string;
  contactName: string;
  email: string;
  roomCount: number;
  note?: string;
}): PropertyInquiry {
  const propertyName = String(input.propertyName || '').trim();
  const destination = String(input.destination || '').trim();
  const contactName = String(input.contactName || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const roomCount = Number(input.roomCount || 1);
  const note = String(input.note || '').trim().slice(0, 1000);

  if (propertyName.length < 2) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter your property name.');
  }
  if (destination.length < 2) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter the property location.');
  }
  if (contactName.length < 2) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter a contact person name.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new BookingValidationError(400, 'ValidationError', 'Please enter a valid contact email.');
  }

  const state = loadDatabase();
  const nextId = state.propertyInquiries.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  const record: PropertyInquiry = {
    id: nextId,
    propertyName,
    destination,
    contactName,
    email,
    roomCount: Math.max(1, Math.min(500, Math.round(roomCount))),
    note,
    createdAt: new Date().toISOString(),
  };
  state.propertyInquiries.push(record);
  saveDatabase(state);
  return record;
}

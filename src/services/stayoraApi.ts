import type { BookingRecord, Destination, Hotel, RoomType, SiteSettings } from '../types/stayora';

export interface HotelsApiResponse {
  data: Hotel[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
    availableCategories: string[];
    availableAmenities: string[];
  };
}

export interface AvailabilityResponse {
  roomId: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalInventory: number;
  availableRooms: number;
  canBook: boolean;
  pricePerNight: number;
  subtotal: number;
  taxesAndFees: number;
  totalPrice: number;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.error?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body as T;
}

export const stayoraApi = {
  async getSiteSettings(): Promise<SiteSettings> {
    const res = await requestJson<{ data: SiteSettings }>('/api/site-setting');
    return res.data;
  },

  async getDestinations(featured = false): Promise<Destination[]> {
    const qs = featured ? '?featured=true' : '';
    const res = await requestJson<{ data: Destination[] }>(`/api/destinations${qs}`);
    return res.data;
  },

  async searchHotels(params: Record<string, string | number | boolean | undefined>): Promise<HotelsApiResponse> {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== null) {
        search.set(k, String(v));
      }
    });
    const qs = search.toString();
    return requestJson<HotelsApiResponse>(`/api/hotels${qs ? `?${qs}` : ''}`);
  },

  async getHotelBySlug(slug: string, checkIn?: string, checkOut?: string): Promise<Hotel> {
    const search = new URLSearchParams();
    if (checkIn) search.set('checkIn', checkIn);
    if (checkOut) search.set('checkOut', checkOut);
    const qs = search.toString();
    const res = await requestJson<{ data: Hotel }>(
      `/api/hotels/${encodeURIComponent(slug)}${qs ? `?${qs}` : ''}`
    );
    return res.data;
  },

  async getRoomById(
    roomId: number,
    checkIn?: string,
    checkOut?: string
  ): Promise<RoomType & { hotel: Hotel; nights: number; taxRate: number }> {
    const search = new URLSearchParams();
    if (checkIn) search.set('checkIn', checkIn);
    if (checkOut) search.set('checkOut', checkOut);
    const qs = search.toString();
    const res = await requestJson<{ data: RoomType & { hotel: Hotel; nights: number; taxRate: number } }>(
      `/api/room-types/${roomId}${qs ? `?${qs}` : ''}`
    );
    return res.data;
  },

  async checkAvailability(params: {
    roomId: number;
    checkIn: string;
    checkOut: string;
    rooms?: number;
  }): Promise<AvailabilityResponse> {
    const search = new URLSearchParams({
      roomId: String(params.roomId),
      checkIn: params.checkIn,
      checkOut: params.checkOut,
      rooms: String(params.rooms || 1),
    });
    const res = await requestJson<{ data: AvailabilityResponse }>(`/api/availability?${search.toString()}`);
    return res.data;
  },

  async createBooking(payload: {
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
  }): Promise<BookingRecord> {
    const res = await requestJson<{ data: BookingRecord }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getBookingByReference(referenceOrId: string): Promise<BookingRecord> {
    const res = await requestJson<{ data: BookingRecord }>(
      `/api/bookings/${encodeURIComponent(referenceOrId)}`
    );
    return res.data;
  },

  async lookupBookings(email: string, reference: string): Promise<BookingRecord[]> {
    const search = new URLSearchParams({ email, reference });
    const res = await requestJson<{ data: BookingRecord[] }>(`/api/bookings?${search.toString()}`);
    return res.data;
  },

  async submitContactInquiry(payload: {
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    message: string;
  }): Promise<{ id: number }> {
    const res = await requestJson<{ data: { id: number } }>('/api/contact-inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async submitPropertyInquiry(payload: {
    propertyName: string;
    destination: string;
    contactName: string;
    email: string;
    roomCount: number;
    note?: string;
  }): Promise<{ id: number }> {
    const res = await requestJson<{ data: { id: number } }>('/api/property-inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async subscribeNewsletter(email: string): Promise<{ email: string; subscribed: boolean }> {
    const res = await requestJson<{ data: { email: string; subscribed: boolean } }>(
      '/api/newsletter',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    );
    return res.data;
  },
};

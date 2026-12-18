import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  BookingPayload,
  BookingRecord,
  ContactInquiryPayload,
  Destination,
  Hotel,
  HotelCategory,
  Review,
  RoomType,
  StrapiResponse,
} from '../models/stayora.models';

export interface HotelSearchParams {
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  rooms?: number;
  minPrice?: number;
  maxPrice?: number;
  category?: string;
  amenities?: string;
  minRating?: number;
  offersOnly?: boolean | string;
  featured?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

@Injectable({ providedIn: 'root' })
export class StayoraApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  private readonly roomDocumentIdByNumericId = new Map<number, string>();
  private readonly bookingCache = new Map<string, BookingRecord>();

  private readonly hotelImageFallbacks: Record<string, string> = {
    'misty-mountain-retreat': '/uploads/hotel-misty-mountain.jpg',
    'backwater-bliss-resort': '/uploads/hotel-backwater-bliss.jpg',
    'wayanad-forest-escape': '/uploads/hotel-wayanad-forest.jpg',
  };

  private readonly destinationImageFallbacks: Record<string, string> = {
    munnar: '/uploads/dest-munnar.jpg',
    alleppey: '/uploads/dest-alleppey.jpg',
    wayanad: '/uploads/dest-wayanad.jpg',
    kochi: '/uploads/hotel-kochi-heritage.jpg',
    goa: '/uploads/hotel-goa-coastal.jpg',
    jaipur: '/uploads/hotel-jaipur-haveli.jpg',
  };

  private readonly categoryImageFallbacks: Record<string, string> = {
    'Heritage House': '/uploads/hotel-kochi-heritage.jpg',
    'Hillside Retreat': '/uploads/hotel-misty-mountain.jpg',
    'Forest Sanctuary': '/uploads/hotel-wayanad-forest.jpg',
    'Coastal Villa': '/uploads/hotel-backwater-bliss.jpg',
    'Palace Haveli': '/uploads/hotel-jaipur-haveli.jpg',
    'Boutique Hotel': '/uploads/hotel-goa-coastal.jpg',
  };

  resolveMediaUrl(media?: unknown): string {
    const url = this.extractMediaUrl(media);
    if (!url) return '';
    if (
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('/src/') ||
      url.startsWith('/images/') ||
      url.startsWith('assets/')
    ) {
      return url;
    }
    return `${environment.mediaBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  getDestinations(featured = false): Observable<Destination[]> {
    let params = new HttpParams()
      .set('populate', '*')
      .set('pagination[pageSize]', '50');
    if (featured) {
      params = params.set('filters[featured][$eq]', 'true');
    }
    return this.http
      .get<StrapiResponse<any[]>>(`${this.apiUrl}/destinations`, { params })
      .pipe(
        map((res) => (res.data || []).map((item) => this.normalizeDestination(item))),
        catchError(this.handleError)
      );
  }

  searchHotels(
    filters: HotelSearchParams
  ): Observable<StrapiResponse<Hotel[]>> {
    const params = new HttpParams()
      .set('populate', '*')
      .set('pagination[pageSize]', '100');

    return this.http
      .get<StrapiResponse<any[]>>(`${this.apiUrl}/hotels`, { params })
      .pipe(
        map((res) => {
          const allHotels = (res.data || []).map((item) =>
            this.normalizeHotel(item)
          );
          const filtered = this.applyHotelFilters(allHotels, filters);
          const sorted = this.applyHotelSort(filtered, filters.sort);

          const page = Math.max(1, Number(filters.page || 1));
          const pageSize = Math.max(1, Number(filters.pageSize || 50));
          const start = (page - 1) * pageSize;
          const paged = sorted.slice(start, start + pageSize);

          return {
            data: paged,
            meta: {
              pagination: {
                page,
                pageSize,
                pageCount: Math.max(1, Math.ceil(sorted.length / pageSize)),
                total: sorted.length,
              },
            },
          };
        }),
        catchError(this.handleError)
      );
  }

  getHotelBySlug(
    slug: string,
    _checkIn?: string,
    _checkOut?: string
  ): Observable<Hotel> {
    const params = new HttpParams()
      .set('filters[slug][$eq]', slug)
      .set('populate', '*');

    return this.http
      .get<StrapiResponse<any[]>>(`${this.apiUrl}/hotels`, { params })
      .pipe(
        map((res) => {
          const raw = res.data?.[0];
          if (!raw) {
            throw new Error('Hotel not found');
          }
          return this.normalizeHotel(raw);
        }),
        catchError(this.handleError)
      );
  }

  getRoomById(
    roomId: number | string,
    checkIn?: string,
    checkOut?: string
  ): Observable<RoomType & { hotel: Hotel; nights: number; taxRate: number }> {
    const isNumeric = /^\d+$/.test(String(roomId));
    const request$ = isNumeric
      ? this.http
          .get<StrapiResponse<any[]>>(`${this.apiUrl}/room-types`, {
            params: new HttpParams()
              .set('filters[id][$eq]', String(roomId))
              .set('populate', '*'),
          })
          .pipe(
            map((res) => {
              const raw = res.data?.[0];
              if (!raw) throw new Error('Room category not found.');
              return raw;
            })
          )
      : this.http
          .get<StrapiResponse<any>>(
            `${this.apiUrl}/room-types/${encodeURIComponent(String(roomId))}`,
            { params: new HttpParams().set('populate', '*') }
          )
          .pipe(map((res) => res.data));

    return request$.pipe(
      switchMap((raw) => {
        const room = this.normalizeRoom(raw);
        const hotel = this.normalizeHotel(raw.hotel || {});
        const baseResult = {
          ...room,
          hotel,
          nights: 1,
          taxRate: 0.18,
        };

        if (checkIn && checkOut && room.documentId) {
          const availParams = new HttpParams()
            .set('roomTypeId', room.documentId)
            .set('checkIn', checkIn)
            .set('checkOut', checkOut);
          return this.http
            .get<{ data: { nights: number; availableRooms: number } }>(
              `${this.apiUrl}/bookings/availability`,
              { params: availParams }
            )
            .pipe(
              map((avail) => ({
                ...baseResult,
                nights: avail.data?.nights ?? 1,
                availableRooms: avail.data?.availableRooms ?? room.availableRooms,
              })),
              catchError(() => of(baseResult))
            );
        }

        return of(baseResult);
      }),
      catchError(this.handleError)
    );
  }

  createBooking(payload: BookingPayload): Observable<BookingRecord> {
    const cachedDocId = this.roomDocumentIdByNumericId.get(payload.roomId);
    const resolveDocId$ = cachedDocId
      ? of(cachedDocId)
      : this.getRoomById(payload.roomId).pipe(map((room) => room.documentId));

    return resolveDocId$.pipe(
      switchMap((roomDocumentId) => {
        const strapiPayload = {
          roomTypeId: roomDocumentId || String(payload.roomId),
          checkIn: payload.checkIn,
          checkOut: payload.checkOut,
          adults: payload.adults,
          children: payload.children,
          roomsCount: payload.roomsCount,
          guestDetails: {
            fullName: payload.guestName,
            email: payload.guestEmail,
            phone: payload.guestPhone,
            specialRequests: payload.specialRequests || '',
          },
        };

        return this.http.post<StrapiResponse<any>>(
          `${this.apiUrl}/bookings`,
          strapiPayload
        );
      }),
      map((res) => this.normalizeBooking(res.data)),
      tap((record) => {
        if (record.bookingReference) {
          this.bookingCache.set(record.bookingReference, record);
        }
      }),
      catchError(this.handleError)
    );
  }

  getBookingConfirmation(referenceOrId: string): Observable<BookingRecord> {
    const cached = this.bookingCache.get(referenceOrId);
    if (cached) {
      return of(cached);
    }

    return this.http
      .get<StrapiResponse<any>>(
        `${this.apiUrl}/bookings/${encodeURIComponent(referenceOrId)}`,
        { params: new HttpParams().set('populate', '*') }
      )
      .pipe(
        map((res) => this.normalizeBooking(res.data)),
        catchError(this.handleError)
      );
  }

  submitContactInquiry(
    payload: ContactInquiryPayload
  ): Observable<{ id: number }> {
    return this.http
      .post<StrapiResponse<{ id: number }>>(`${this.apiUrl}/contact-inquiries`, {
        data: payload,
      })
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  private extractMediaUrl(media: unknown): string {
    if (!media) return '';
    if (typeof media === 'string') return media;
    if (Array.isArray(media)) {
      return media.length ? this.extractMediaUrl(media[0]) : '';
    }
    if (typeof media === 'object') {
      const obj = media as Record<string, any>;
      if (typeof obj['url'] === 'string') return obj['url'];
      if (obj['data']) return this.extractMediaUrl(obj['data']);
      if (obj['attributes']?.['url']) return String(obj['attributes']['url']);
    }
    return '';
  }

  private normalizeDestination(raw: any): Destination {
    const slug = String(raw.slug || '');
    const extractedCover =
      this.extractMediaUrl(raw.coverImage) || String(raw.coverImagePath || '');

    return {
      id: Number(raw.id || 0),
      documentId: String(raw.documentId || ''),
      name: String(raw.name || ''),
      slug,
      region: String(raw.region || ''),
      tagline: String(raw.tagline || ''),
      description: String(raw.description || ''),
      coverImage:
        extractedCover || this.destinationImageFallbacks[slug] || '/uploads/dest-munnar.jpg',
      featured: Boolean(raw.featured),
      bestSeason: String(raw.bestSeason || ''),
      hotelCount:
        typeof raw.hotelCount === 'number'
          ? raw.hotelCount
          : Array.isArray(raw.hotels)
            ? raw.hotels.length
            : undefined,
    };
  }

  private normalizeRoom(raw: any, fallbackHotelId = 0): RoomType {
    const id = Number(raw.id || 0);
    const documentId = String(raw.documentId || '');
    if (id && documentId) {
      this.roomDocumentIdByNumericId.set(id, documentId);
    }

    const totalInventory = Number(raw.totalInventory ?? raw.availableRooms ?? 1);
    const amenitiesRaw = Array.isArray(raw.amenities) ? raw.amenities : [];
    const amenities = amenitiesRaw
      .map((a: any) => (typeof a === 'string' ? a : a?.label || a?.name || ''))
      .filter(Boolean);

    return {
      id,
      documentId,
      hotelId: Number(raw.hotelId ?? raw.hotel?.id ?? fallbackHotelId),
      name: String(raw.name || ''),
      description: String(raw.description || ''),
      image:
        this.extractMediaUrl(raw.image || raw.images) ||
        String(raw.imagePath || ''),
      maxOccupancy: Number(raw.maxOccupancy || 2),
      bedConfiguration: String(raw.bedConfiguration || ''),
      roomSizeSqM: Number(raw.roomSizeSqM || 0),
      amenities,
      basePrice: Number(raw.basePrice || 0),
      totalInventory,
      availableRooms: Number(raw.availableRooms ?? totalInventory),
    };
  }

  private normalizeReview(raw: any, fallbackHotelId = 0): Review {
    return {
      id: Number(raw.id || 0),
      hotelId: Number(raw.hotelId ?? raw.hotel?.id ?? fallbackHotelId),
      guestName: String(raw.guestName || 'Guest'),
      originCity: String(raw.originCity || ''),
      rating: Number(raw.rating || 0),
      title: String(raw.title || ''),
      content: String(raw.content ?? raw.reviewContent ?? ''),
      reviewDate: String(raw.reviewDate || ''),
    };
  }

  private normalizeHotel(raw: any): Hotel {
    const id = Number(raw.id || 0);
    const rawRooms: any[] = Array.isArray(raw.rooms)
      ? raw.rooms
      : Array.isArray(raw.roomTypes)
        ? raw.roomTypes
        : [];
    const rooms = rawRooms.map((r) => this.normalizeRoom(r, id));

    const rawReviews: any[] = Array.isArray(raw.reviews) ? raw.reviews : [];
    const reviews = rawReviews.map((rv) => this.normalizeReview(rv, id));

    const rawAmenities: any[] = Array.isArray(raw.amenities) ? raw.amenities : [];
    const amenities = rawAmenities
      .map((a: any) => (typeof a === 'string' ? a : a?.label || a?.name || ''))
      .filter(Boolean);

    const galleryRaw: any[] = Array.isArray(raw.gallery)
      ? raw.gallery
      : Array.isArray(raw.galleryPaths)
        ? raw.galleryPaths
        : [];
    const gallery = galleryRaw
      .map((g) => this.extractMediaUrl(g))
      .filter(Boolean);

    const startingPrice =
      typeof raw.startingPrice === 'number'
        ? raw.startingPrice
        : rooms.length > 0
          ? Math.min(...rooms.map((r) => r.basePrice))
          : 0;

    const reviewCount =
      typeof raw.reviewCount === 'number' ? raw.reviewCount : reviews.length;

    const averageRating =
      typeof raw.averageRating === 'number' || raw.averageRating === null
        ? raw.averageRating
        : reviews.length > 0
          ? Number(
              (
                reviews.reduce((sum, rv) => sum + rv.rating, 0) /
                reviews.length
              ).toFixed(1)
            )
          : null;

    const slug = String(raw.slug || '');
    const destinationSlug = String(
      raw.destinationSlug || raw.destination?.slug || ''
    );
    const category = (raw.category || 'Boutique Hotel') as HotelCategory;
    const extractedMainImage =
      this.extractMediaUrl(raw.mainImage) || String(raw.mainImagePath || '');
    const fallbackMainImage =
      this.hotelImageFallbacks[slug] ||
      this.categoryImageFallbacks[category] ||
      this.destinationImageFallbacks[destinationSlug] ||
      '/uploads/hotel-misty-mountain.jpg';

    return {
      id,
      documentId: String(raw.documentId || ''),
      name: String(raw.name || ''),
      slug,
      description: String(raw.description || ''),
      editorialNote: String(raw.editorialNote || ''),
      destinationName: String(
        raw.destinationName || raw.destination?.name || ''
      ),
      destinationSlug,
      address: String(raw.address || ''),
      coordinatesLabel: String(raw.coordinatesLabel || ''),
      mainImage: extractedMainImage || fallbackMainImage,
      gallery,
      amenities,
      category,
      checkInTime: String(raw.checkInTime || '14:00'),
      checkOutTime: String(raw.checkOutTime || '11:00'),
      cancellationPolicy: String(raw.cancellationPolicy || ''),
      featured: Boolean(raw.featured),
      offerLabel: raw.offerLabel ? String(raw.offerLabel) : undefined,
      startingPrice,
      reviewCount,
      averageRating,
      rooms,
      reviews,
    };
  }

  private normalizeBooking(raw: any): BookingRecord {
    const guest = raw.guestDetails || {};
    const nights = Math.max(1, Number(raw.nights || 1));
    const roomsCount = Math.max(1, Number(raw.roomsCount || 1));
    const subtotal = Number(raw.subtotal || 0);

    return {
      id: Number(raw.id || 0),
      bookingReference: String(raw.bookingReference || raw.documentId || ''),
      hotelName: String(raw.hotelName || raw.hotel?.name || ''),
      hotelSlug: String(raw.hotelSlug || raw.hotel?.slug || ''),
      hotelAddress: String(raw.hotelAddress || raw.hotel?.address || ''),
      roomName: String(raw.roomName || raw.roomType?.name || ''),
      checkIn: String(raw.checkIn || ''),
      checkOut: String(raw.checkOut || ''),
      nights,
      adults: Number(raw.adults || 1),
      children: Number(raw.children || 0),
      roomsCount,
      guestName: String(raw.guestName || guest.fullName || ''),
      guestEmail: String(raw.guestEmail || guest.email || ''),
      guestPhone: String(raw.guestPhone || guest.phone || ''),
      specialRequests: String(
        raw.specialRequests || guest.specialRequests || ''
      ),
      pricePerNight:
        Number(raw.pricePerNight) ||
        Math.round(subtotal / (nights * roomsCount)) ||
        Number(raw.roomType?.basePrice || 0),
      subtotal,
      taxesAndFees: Number(raw.taxesAndFees || 0),
      totalPrice: Number(raw.totalPrice || 0),
      status: (raw.status || raw.bookingStatus || 'confirmed') as
        | 'confirmed'
        | 'cancelled',
    };
  }

  private applyHotelFilters(
    hotels: Hotel[],
    filters: HotelSearchParams
  ): Hotel[] {
    const destination = String(filters.destination || '')
      .trim()
      .toLowerCase();
    const minPrice = Number(filters.minPrice || 0);
    const maxPrice =
      filters.maxPrice !== undefined &&
      filters.maxPrice !== null &&
      Number(filters.maxPrice) > 0
        ? Number(filters.maxPrice)
        : Number.MAX_SAFE_INTEGER;
    const minRating = Number(filters.minRating || 0);
    const guests = Number(filters.guests || 0);
    const roomsRequested = Number(filters.rooms || 0);
    const offersOnly =
      filters.offersOnly === true || filters.offersOnly === 'true';

    const categories = String(filters.category || '')
      .split(',')
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);

    const amenities = String(filters.amenities || '')
      .split(',')
      .map((a) => a.trim().toLowerCase())
      .filter(Boolean);

    return hotels.filter((hotel) => {
      if (destination) {
        const haystack = [
          hotel.destinationSlug,
          hotel.destinationName,
          hotel.name,
          hotel.address,
          hotel.coordinatesLabel,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(destination)) return false;
      }

      if (filters.featured && !hotel.featured) return false;
      if (offersOnly && !hotel.offerLabel) return false;

      if (
        categories.length > 0 &&
        !categories.includes(hotel.category.toLowerCase())
      ) {
        return false;
      }

      if (amenities.length > 0) {
        const hotelAmenities = hotel.amenities.map((a) => a.toLowerCase());
        if (!amenities.every((a) => hotelAmenities.includes(a))) return false;
      }

      if (hotel.startingPrice < minPrice || hotel.startingPrice > maxPrice) {
        return false;
      }

      if (minRating > 0 && (hotel.averageRating ?? 0) < minRating) {
        return false;
      }

      if (guests > 0 || roomsRequested > 0) {
        const rooms = hotel.rooms || [];
        if (rooms.length > 0) {
          const reqRooms = Math.max(1, roomsRequested);
          const hasCapableRoom = rooms.some(
            (r) =>
              r.availableRooms >= reqRooms &&
              r.maxOccupancy * reqRooms >= guests
          );
          if (!hasCapableRoom) return false;
        }
      }

      return true;
    });
  }

  private applyHotelSort(hotels: Hotel[], sort?: string): Hotel[] {
    const list = [...hotels];
    switch (sort) {
      case 'price_asc':
        return list.sort((a, b) => a.startingPrice - b.startingPrice);
      case 'price_desc':
        return list.sort((a, b) => b.startingPrice - a.startingPrice);
      case 'rating_desc':
        return list.sort(
          (a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0)
        );
      case 'recommended':
      default:
        return list.sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return (b.averageRating ?? 0) - (a.averageRating ?? 0);
        });
    }
  }

  private handleError(error: HttpErrorResponse | Error): Observable<never> {
    if (error instanceof HttpErrorResponse) {
      const message =
        error.error?.error?.message ||
        error.message ||
        'Unable to reach Stayora services. Please try again.';
      return throwError(() => new Error(message));
    }
    return throwError(() => error);
  }
}

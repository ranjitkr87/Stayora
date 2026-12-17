import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  BookingPayload,
  BookingRecord,
  ContactInquiryPayload,
  Destination,
  Hotel,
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
  sort?: string;
  page?: number;
  pageSize?: number;
}

@Injectable({ providedIn: 'root' })
export class StayoraApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  resolveMediaUrl(url?: string): string {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/src/')) {
      return url;
    }
    return `${environment.mediaBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  getDestinations(featured = false): Observable<Destination[]> {
    const params = featured ? new HttpParams().set('featured', 'true') : undefined;
    return this.http
      .get<StrapiResponse<Destination[]>>(`${this.apiUrl}/destinations`, { params })
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  searchHotels(filters: HotelSearchParams): Observable<StrapiResponse<Hotel[]>> {
    let params = new HttpParams().set('populate', 'destination,mainImage,roomTypes,reviews');
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return this.http
      .get<StrapiResponse<Hotel[]>>(`${this.apiUrl}/hotels`, { params })
      .pipe(catchError(this.handleError));
  }

  getHotelBySlug(slug: string, checkIn?: string, checkOut?: string): Observable<Hotel> {
    let params = new HttpParams().set('populate', 'deep');
    if (checkIn) params = params.set('checkIn', checkIn);
    if (checkOut) params = params.set('checkOut', checkOut);
    return this.http
      .get<StrapiResponse<Hotel>>(`${this.apiUrl}/hotels/${encodeURIComponent(slug)}`, { params })
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  getRoomById(roomId: number, checkIn?: string, checkOut?: string): Observable<RoomType & { hotel: Hotel; nights: number; taxRate: number }> {
    let params = new HttpParams();
    if (checkIn) params = params.set('checkIn', checkIn);
    if (checkOut) params = params.set('checkOut', checkOut);
    return this.http
      .get<StrapiResponse<RoomType & { hotel: Hotel; nights: number; taxRate: number }>>(
        `${this.apiUrl}/room-types/${roomId}`,
        { params }
      )
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  createBooking(payload: BookingPayload): Observable<BookingRecord> {
    return this.http
      .post<StrapiResponse<BookingRecord>>(`${this.apiUrl}/bookings`, payload)
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  getBookingConfirmation(referenceOrId: string): Observable<BookingRecord> {
    return this.http
      .get<StrapiResponse<BookingRecord>>(
        `${this.apiUrl}/bookings/${encodeURIComponent(referenceOrId)}`
      )
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  submitContactInquiry(payload: ContactInquiryPayload): Observable<{ id: number }> {
    return this.http
      .post<StrapiResponse<{ id: number }>>(`${this.apiUrl}/contact-inquiries`, payload)
      .pipe(
        map((res) => res.data),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message =
      error.error?.error?.message ||
      error.message ||
      'Unable to reach Stayora services. Please try again.';
    return throwError(() => new Error(message));
  }
}

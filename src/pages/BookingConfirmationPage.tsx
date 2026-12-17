import { useEffect, useState } from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import { StayoraImage } from '../components/StayoraImage';
import { stayoraApi } from '../services/stayoraApi';
import type { BookingRecord } from '../types/stayora';
import { formatCurrencyINR, formatReadableDate } from '../utils/formatters';

interface BookingConfirmationPageProps {
  referenceOrId: string;
  onNavigate: (path: string) => void;
}

export function BookingConfirmationPage({
  referenceOrId,
  onNavigate,
}: BookingConfirmationPageProps) {
  const [booking, setBooking] = useState<BookingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    stayoraApi
      .getBookingByReference(referenceOrId)
      .then((data) => {
        if (active) setBooking(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Reservation not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [referenceOrId]);

  if (loading) {
    return (
      <div className="max-w-[880px] mx-auto px-5 sm:px-8 py-14">
        <div className="h-96 bg-[#EBE6DC] animate-pulse" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-[880px] mx-auto px-5 sm:px-8 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#252923]">Reservation record not found</h1>
        <p className="text-sm text-[#252923]/70">{error}</p>
        <button
          type="button"
          onClick={() => onNavigate('/hotels')}
          className="px-6 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
        >
          Browse curated stays
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[900px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <div className="bg-[#FFFFFF] border border-[#252923]/15 p-6 sm:p-10 space-y-8">
        {/* Confirmation Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#252923]/12 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-medium text-[#727C62]">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>Reservation {booking.status}</span>
            </div>
            <h1 className="font-serif text-4xl text-[#252923] tabular-nums">
              {booking.bookingReference}
            </h1>
            <p className="text-sm text-[#252923]/75">
              A record of this reservation has been saved for {booking.guestName}. Please retain your booking reference for check-in.
            </p>
          </div>

          <div className="no-print flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#252923]/25 text-sm font-medium text-[#252923] hover:bg-[#F7F5F0] cursor-pointer"
            >
              <Printer size={15} aria-hidden="true" />
              <span>Print itinerary</span>
            </button>
          </div>
        </div>

        {/* Property & Room Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-6 border-b border-[#252923]/12 pb-8">
          <div className="aspect-[4/3] bg-[#EBE6DC] overflow-hidden">
            <StayoraImage
              src={booking.hotelImage}
              alt={booking.hotelName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-3xl text-[#252923]">{booking.hotelName}</h2>
            <p className="text-sm text-[#252923]/70">{booking.hotelAddress}</p>
            <p className="text-sm font-medium text-[#252923] pt-1">
              {booking.roomName} · {booking.roomBedConfiguration}
            </p>
            <p className="text-xs text-[#727C62] tabular-nums">
              Check-in from {booking.checkInTime} · Check-out by {booking.checkOutTime}
            </p>
          </div>
        </div>

        {/* Itinerary Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-b border-[#252923]/12 pb-8">
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-wider text-[#727C62] font-medium">
              Stay schedule
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#252923]/65">Check-in</dt>
                <dd className="font-medium tabular-nums">{formatReadableDate(booking.checkIn)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#252923]/65">Check-out</dt>
                <dd className="font-medium tabular-nums">{formatReadableDate(booking.checkOut)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#252923]/65">Duration</dt>
                <dd className="font-medium tabular-nums">
                  {booking.nights} night{booking.nights > 1 ? 's' : ''}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#252923]/65">Party &amp; rooms</dt>
                <dd className="font-medium tabular-nums">
                  {booking.adults} adult{booking.adults > 1 ? 's' : ''}
                  {booking.children > 0 ? `, ${booking.children} child` : ''} · {booking.roomsCount} room
                  {booking.roomsCount > 1 ? 's' : ''}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-wider text-[#727C62] font-medium">
              Guest details
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#252923]/65">Name</dt>
                <dd className="font-medium text-right">{booking.guestName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#252923]/65">Email</dt>
                <dd className="font-medium text-right">{booking.guestEmail}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#252923]/65">Phone</dt>
                <dd className="font-medium tabular-nums text-right">{booking.guestPhone}</dd>
              </div>
              {booking.specialRequests && (
                <div className="pt-1">
                  <dt className="text-[#252923]/65 text-xs mb-0.5">Special requests</dt>
                  <dd className="text-xs text-[#252923]/85">{booking.specialRequests}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Itemized Charges */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-[#727C62] font-medium">
            Charges summary (payable at property)
          </h3>
          <div className="space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-[#252923]/80">
              <span>
                {formatCurrencyINR(booking.pricePerNight)} × {booking.nights} night
                {booking.nights > 1 ? 's' : ''} × {booking.roomsCount} room
                {booking.roomsCount > 1 ? 's' : ''}
              </span>
              <span>{formatCurrencyINR(booking.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#252923]/70">
              <span>Hospitality taxes &amp; fees</span>
              <span>{formatCurrencyINR(booking.taxesAndFees)}</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-[#252923] pt-3 border-t border-[#252923]/12">
              <span>Total payable</span>
              <span>{formatCurrencyINR(booking.totalPrice)}</span>
            </div>
          </div>
          <p className="text-xs text-[#252923]/65 pt-2">{booking.cancellationPolicy}</p>
        </div>

        <div className="no-print pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#252923]/12">
          <button
            type="button"
            onClick={() => onNavigate(`/hotels/${booking.hotelSlug}`)}
            className="text-sm font-medium text-[#252923] hover:text-[#B77B5C] cursor-pointer"
          >
            View property profile
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/hotels')}
            className="px-6 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] cursor-pointer"
          >
            Explore more stays
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck, ShieldCheck } from 'lucide-react';
import { StayoraImage } from '../components/StayoraImage';
import { stayoraApi, type AvailabilityResponse } from '../services/stayoraApi';
import type { Hotel, RoomType } from '../types/stayora';
import { defaultDates, formatCurrencyINR, formatReadableDate, todayISO } from '../utils/formatters';

interface BookingPageProps {
  roomId: number;
  queryString: string;
  onNavigate: (path: string) => void;
}

export function BookingPage({ roomId, queryString, onNavigate }: BookingPageProps) {
  const urlParams = useMemo(() => new URLSearchParams(queryString), [queryString]);
  const fallbackDates = useMemo(() => defaultDates(), []);

  const [checkIn, setCheckIn] = useState(urlParams.get('checkIn') || fallbackDates.checkIn);
  const [checkOut, setCheckOut] = useState(urlParams.get('checkOut') || fallbackDates.checkOut);
  const [adults, setAdults] = useState(Number(urlParams.get('adults') || 2));
  const [children, setChildren] = useState(Number(urlParams.get('children') || 0));
  const [roomsCount, setRoomsCount] = useState(Number(urlParams.get('rooms') || 1));

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [room, setRoom] = useState<RoomType | null>(null);
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [checkingAvail, setCheckingAvail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    stayoraApi
      .getRoomById(roomId, checkIn, checkOut)
      .then((res) => {
        if (!active) return;
        setRoom(res);
        setHotel(res.hotel);
      })
      .catch((err) => {
        if (!active) return;
        setServerError(err instanceof Error ? err.message : 'Unable to load room details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roomId]);

  useEffect(() => {
    if (!roomId || !checkIn || !checkOut) return;
    let active = true;
    setCheckingAvail(true);
    stayoraApi
      .checkAvailability({ roomId, checkIn, checkOut, rooms: roomsCount })
      .then((res) => {
        if (active) setAvailability(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingAvail(false);
      });
    return () => {
      active = false;
    };
  }, [roomId, checkIn, checkOut, roomsCount]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    const today = todayISO();

    if (!checkIn || checkIn < today) {
      errors.dates = 'Check-in date must be today or later.';
    } else if (!checkOut || checkOut <= checkIn) {
      errors.dates = 'Check-out date must be at least one night after check-in.';
    }

    if (room && adults + children > room.maxOccupancy * roomsCount) {
      errors.guests = `${room.name} allows up to ${room.maxOccupancy * roomsCount} guests for ${roomsCount} room(s).`;
    }

    if (availability && !availability.canBook) {
      errors.availability =
        availability.availableRooms === 0
          ? 'No rooms of this category remain for the selected dates.'
          : `Only ${availability.availableRooms} room(s) available for these dates.`;
    }

    if (guestName.trim().length < 2) {
      errors.guestName = 'Please enter the primary guest’s full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(guestEmail.trim())) {
      errors.guestEmail = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s().-]{7,24}$/.test(guestPhone.trim())) {
      errors.guestPhone = 'Please enter a valid contact phone number.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const booking = await stayoraApi.createBooking({
        roomId,
        checkIn,
        checkOut,
        adults,
        children,
        roomsCount,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        specialRequests: specialRequests.trim(),
      });
      onNavigate(`/booking-confirmation/${booking.bookingReference}`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to confirm booking.');
      // Refresh live availability in case another reservation took the room
      stayoraApi
        .checkAvailability({ roomId, checkIn, checkOut, rooms: roomsCount })
        .then(setAvailability)
        .catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-12 space-y-6">
        <div className="h-10 w-72 bg-[#EBE6DC] animate-pulse" />
        <div className="h-96 bg-[#EBE6DC] animate-pulse" />
      </div>
    );
  }

  if (!room || !hotel) {
    return (
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#252923]">Room category unavailable</h1>
        <p className="text-sm text-[#252923]/70">{serverError || 'The requested room could not be found.'}</p>
        <button
          type="button"
          onClick={() => onNavigate('/hotels')}
          className="px-6 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
        >
          Browse hotels
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate(`/hotels/${hotel.slug}`)}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#252923]/70 hover:text-[#252923] mb-6 cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>Back to {hotel.name}</span>
      </button>

      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-1">
          Reservation Request
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252923]">Complete your stay details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 items-start">
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {/* Step 1: Stay dates & occupancy */}
          <section className="bg-[#FFFFFF] border border-[#252923]/12 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#252923]/10 pb-3">
              <h2 className="font-serif text-2xl text-[#252923]">01. Dates &amp; occupancy</h2>
              <span className="text-xs text-[#727C62] tabular-nums">
                {checkingAvail
                  ? 'Checking inventory...'
                  : availability
                    ? `${availability.availableRooms} of ${availability.totalInventory} open`
                    : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bk-checkin" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Check-in date
                </label>
                <input
                  id="bk-checkin"
                  type="date"
                  min={todayISO()}
                  value={checkIn}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCheckIn(next);
                    if (next >= checkOut) {
                      const dt = new Date(`${next}T00:00:00Z`);
                      dt.setUTCDate(dt.getUTCDate() + 2);
                      setCheckOut(dt.toISOString().slice(0, 10));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                />
              </div>
              <div>
                <label htmlFor="bk-checkout" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Check-out date
                </label>
                <input
                  id="bk-checkout"
                  type="date"
                  min={checkIn}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="bk-adults" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Adults
                </label>
                <input
                  id="bk-adults"
                  type="number"
                  min={1}
                  max={12}
                  value={adults}
                  onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                />
              </div>
              <div>
                <label htmlFor="bk-children" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Children
                </label>
                <input
                  id="bk-children"
                  type="number"
                  min={0}
                  max={8}
                  value={children}
                  onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                />
              </div>
              <div>
                <label htmlFor="bk-rooms" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Rooms
                </label>
                <input
                  id="bk-rooms"
                  type="number"
                  min={1}
                  max={Math.max(1, room.totalInventory)}
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                />
              </div>
            </div>

            {formErrors.dates && <p className="text-xs text-[#B77B5C]">{formErrors.dates}</p>}
            {formErrors.guests && <p className="text-xs text-[#B77B5C]">{formErrors.guests}</p>}
            {formErrors.availability && (
              <p className="text-xs text-[#B77B5C]">{formErrors.availability}</p>
            )}
            {availability && !availability.canBook && !formErrors.availability && (
              <p className="text-xs text-[#B77B5C] bg-[#F7F5F0] p-3 border border-[#B77B5C]/40">
                This room category does not have enough open inventory for {checkIn} to {checkOut}. Try adjusting your dates or selecting another category.
              </p>
            )}
          </section>

          {/* Step 2: Guest details */}
          <section className="bg-[#FFFFFF] border border-[#252923]/12 p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#252923] border-b border-[#252923]/10 pb-3">
              02. Guest information
            </h2>

            <div>
              <label htmlFor="bk-name" className="block text-xs font-medium text-[#252923] mb-1.5">
                Full name *
              </label>
              <input
                id="bk-name"
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="As shown on your travel ID"
                className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
              />
              {formErrors.guestName && (
                <p className="text-xs text-[#B77B5C] mt-1">{formErrors.guestName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bk-email" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Email address *
                </label>
                <input
                  id="bk-email"
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                />
                {formErrors.guestEmail && (
                  <p className="text-xs text-[#B77B5C] mt-1">{formErrors.guestEmail}</p>
                )}
              </div>

              <div>
                <label htmlFor="bk-phone" className="block text-xs font-medium text-[#252923] mb-1.5">
                  Phone number *
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                />
                {formErrors.guestPhone && (
                  <p className="text-xs text-[#B77B5C] mt-1">{formErrors.guestPhone}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="bk-requests" className="block text-xs font-medium text-[#252923] mb-1.5">
                Special requests (optional)
              </label>
              <textarea
                id="bk-requests"
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Arrival time, dietary preferences, airport pickup notes..."
                className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
              />
            </div>
          </section>

          {/* Reservation Terms & Submit */}
          <section className="bg-[#FFFFFF] border border-[#252923]/12 p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3 text-sm text-[#252923]/80">
              <ShieldCheck size={18} className="text-[#727C62] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-[#252923]">Direct reservation workflow</p>
                <p className="text-xs text-[#252923]/70 leading-relaxed">
                  No online card payment is collected at this step. Your reservation is validated against real-time property inventory and confirmed with a unique reference number; settlement occurs directly at the property.
                </p>
              </div>
            </div>

            {serverError && (
              <div className="p-4 bg-[#F7F5F0] border border-[#B77B5C] text-sm text-[#B77B5C]">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || (availability !== null && !availability.canBook)}
              className="w-full py-4 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <CalendarCheck size={16} aria-hidden="true" />
              <span>{submitting ? 'Confirming reservation...' : 'Confirm reservation'}</span>
            </button>
          </section>
        </form>

        {/* Sticky Reservation Summary */}
        <aside className="lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#252923]/15 overflow-hidden">
          <div className="aspect-[4/3] bg-[#EBE6DC]">
            <StayoraImage
              src={room.image || hotel.mainImage}
              alt={`${hotel.name} — ${room.name}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 space-y-5">
            <div className="border-b border-[#252923]/10 pb-4 space-y-1">
              <p className="text-xs text-[#727C62]">
                {hotel.destinationName} · {hotel.category}
              </p>
              <h2 className="font-serif text-2xl text-[#252923]">{hotel.name}</h2>
              <p className="text-sm font-medium text-[#252923]/85">{room.name}</p>
              <p className="text-xs text-[#252923]/60">
                {room.bedConfiguration} · Max {room.maxOccupancy} guests per room
              </p>
            </div>

            <div className="space-y-2 text-sm border-b border-[#252923]/10 pb-4">
              <div className="flex justify-between">
                <span className="text-[#252923]/65">Check-in</span>
                <span className="font-medium tabular-nums">{formatReadableDate(checkIn)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#252923]/65">Check-out</span>
                <span className="font-medium tabular-nums">{formatReadableDate(checkOut)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#252923]/65">Stay length</span>
                <span className="font-medium tabular-nums">
                  {availability ? `${availability.nights} night${availability.nights === 1 ? '' : 's'}` : '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#252923]/65">Guests</span>
                <span className="font-medium tabular-nums">
                  {adults} adult{adults > 1 ? 's' : ''}{children > 0 ? `, ${children} child` : ''}
                </span>
              </div>
            </div>

            {availability && availability.nights > 0 && (
              <div className="space-y-2.5 text-sm tabular-nums">
                <div className="flex justify-between text-[#252923]/80">
                  <span>
                    {formatCurrencyINR(availability.pricePerNight)} × {availability.nights} night
                    {availability.nights > 1 ? 's' : ''} × {roomsCount} room{roomsCount > 1 ? 's' : ''}
                  </span>
                  <span>{formatCurrencyINR(availability.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#252923]/70">
                  <span>Taxes &amp; hospitality fees (18%)</span>
                  <span>{formatCurrencyINR(availability.taxesAndFees)}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg text-[#252923] pt-3 border-t border-[#252923]/12">
                  <span>Total payable</span>
                  <span>{formatCurrencyINR(availability.totalPrice)}</span>
                </div>
              </div>
            )}

            <p className="text-xs text-[#252923]/60 leading-relaxed pt-1">
              {hotel.cancellationPolicy}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

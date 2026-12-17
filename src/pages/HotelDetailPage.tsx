import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, MapPin, ShieldCheck, Star, Users } from 'lucide-react';
import { StayoraImage } from '../components/StayoraImage';
import { stayoraApi } from '../services/stayoraApi';
import type { Hotel, RoomType } from '../types/stayora';
import { countNights, defaultDates, formatCurrencyINR, todayISO } from '../utils/formatters';

interface HotelDetailPageProps {
  slug: string;
  queryString: string;
  onNavigate: (path: string) => void;
}

export function HotelDetailPage({ slug, queryString, onNavigate }: HotelDetailPageProps) {
  const urlParams = useMemo(() => new URLSearchParams(queryString), [queryString]);
  const fallbackDates = useMemo(() => defaultDates(), []);

  const [checkIn, setCheckIn] = useState(urlParams.get('checkIn') || fallbackDates.checkIn);
  const [checkOut, setCheckOut] = useState(urlParams.get('checkOut') || fallbackDates.checkOut);
  const [adults, setAdults] = useState(Number(urlParams.get('adults') || 2));
  const [children, setChildren] = useState(Number(urlParams.get('children') || 0));
  const [roomsCount, setRoomsCount] = useState(Number(urlParams.get('rooms') || 1));

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    stayoraApi
      .getHotelBySlug(slug, checkIn, checkOut)
      .then((data) => {
        if (!active) return;
        setHotel(data);
        setSelectedGalleryIndex(0);
        if (data.rooms && data.rooms.length > 0) {
          const firstAvailable = data.rooms.find((r) => r.availableRooms >= roomsCount) || data.rooms[0];
          setSelectedRoomId((prev) =>
            prev && data.rooms?.some((r) => r.id === prev) ? prev : firstAvailable.id
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Property could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, checkIn, checkOut, roomsCount]);

  const nights = countNights(checkIn, checkOut);
  const selectedRoom: RoomType | undefined = hotel?.rooms?.find((r) => r.id === selectedRoomId);
  const subtotal = selectedRoom && nights > 0 ? selectedRoom.basePrice * nights * roomsCount : 0;
  const estimatedTax = Math.round(subtotal * 0.18);
  const totalGuests = adults + children;
  const capacityExceeded = selectedRoom
    ? totalGuests > selectedRoom.maxOccupancy * roomsCount
    : false;
  const insufficientInventory = selectedRoom
    ? selectedRoom.availableRooms < roomsCount
    : false;

  const goToBooking = (roomId: number) => {
    const p = new URLSearchParams({
      checkIn,
      checkOut,
      adults: String(adults),
      children: String(children),
      rooms: String(roomsCount),
    });
    onNavigate(`/booking/${roomId}?${p.toString()}`);
  };

  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-12 space-y-6">
        <div className="h-10 w-64 bg-[#EBE6DC] animate-pulse" />
        <div className="h-[420px] bg-[#EBE6DC] animate-pulse" />
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#252923]">Property not found</h1>
        <p className="text-sm text-[#252923]/70">{error || 'This listing may no longer be active.'}</p>
        <button
          type="button"
          onClick={() => onNavigate('/hotels')}
          className="px-6 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
        >
          Return to all stays
        </button>
      </div>
    );
  }

  const gallery = hotel.gallery && hotel.gallery.length > 0 ? hotel.gallery : [hotel.mainImage];

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => onNavigate(`/hotels?destination=${hotel.destinationSlug}`)}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#252923]/70 hover:text-[#252923] mb-6 cursor-pointer"
      >
        <ArrowLeft size={14} />
        <span>All stays in {hotel.destinationName}</span>
      </button>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#727C62]">
            <span>{hotel.destinationName}</span>
            <span aria-hidden="true">·</span>
            <span>{hotel.category}</span>
            {hotel.offerLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#B77B5C] font-medium">{hotel.offerLabel}</span>
              </>
            )}
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252923]">{hotel.name}</h1>
          <p className="text-sm text-[#252923]/70 flex items-center gap-1.5">
            <MapPin size={14} className="text-[#727C62] shrink-0" />
            <span>{hotel.address}</span>
          </p>
        </div>

        <div className="text-left lg:text-right">
          {hotel.averageRating !== null ? (
            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252923] tabular-nums">
              <Star size={14} className="fill-[#B77B5C] text-[#B77B5C]" aria-hidden="true" />
              <span>{hotel.averageRating.toFixed(1)} out of 5</span>
              <span className="text-[#252923]/60 font-normal">
                · {hotel.reviewCount} verified {hotel.reviewCount === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          ) : (
            <span className="text-xs text-[#727C62] font-medium">
              New listing · awaiting first guest review
            </span>
          )}
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_200px] gap-4 mb-12">
        <div className="aspect-[16/9] lg:aspect-[16/10] bg-[#EBE6DC] overflow-hidden">
          <StayoraImage
            src={gallery[selectedGalleryIndex] || hotel.mainImage}
            alt={`${hotel.name} view ${selectedGalleryIndex + 1}`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-4">
          {gallery.map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => setSelectedGalleryIndex(idx)}
              className={`aspect-[4/3] overflow-hidden bg-[#EBE6DC] border-2 transition-colors cursor-pointer ${
                selectedGalleryIndex === idx ? 'border-[#252923]' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <StayoraImage
                src={imgUrl}
                alt={`${hotel.name} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sticky Desktop Booking Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_370px] gap-12 items-start">
        <div className="space-y-14">
          {/* Overview */}
          <section className="space-y-4">
            <h2 className="font-serif text-3xl text-[#252923]">The stay</h2>
            <p className="text-base text-[#252923]/85 leading-relaxed">{hotel.description}</p>
            <p className="text-sm text-[#727C62] italic font-serif text-lg">
              “{hotel.editorialNote}”
            </p>
          </section>

          {/* Amenities */}
          <section className="pt-10 border-t border-[#252923]/12 space-y-5">
            <h2 className="font-serif text-3xl text-[#252923]">Property amenities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6">
              {hotel.amenities.map((amenity) => (
                <div key={amenity} className="flex items-center gap-2.5 text-sm text-[#252923]/85">
                  <Check size={15} className="text-[#727C62] shrink-0" aria-hidden="true" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Room Categories */}
          <section id="rooms" className="pt-10 border-t border-[#252923]/12 space-y-6">
            <div>
              <h2 className="font-serif text-3xl text-[#252923]">Room categories</h2>
              <p className="text-sm text-[#252923]/65 mt-1">
                Live inventory shown for {checkIn} to {checkOut} ({nights} night{nights === 1 ? '' : 's'}).
              </p>
            </div>

            <div className="space-y-6">
              {hotel.rooms?.map((room) => {
                const isSelected = room.id === selectedRoomId;
                const soldOut = room.availableRooms < roomsCount;
                return (
                  <article
                    key={room.id}
                    className={`bg-[#FFFFFF] border p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-6 transition-colors ${
                      isSelected ? 'border-[#252923]' : 'border-[#252923]/12'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-[#EBE6DC] overflow-hidden">
                      <StayoraImage
                        src={room.image}
                        alt={room.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-serif text-2xl text-[#252923]">{room.name}</h3>
                          <p className="text-lg font-medium text-[#252923] tabular-nums">
                            {formatCurrencyINR(room.basePrice)}{' '}
                            <span className="text-xs font-normal text-[#252923]/60">/ night</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#727C62]">
                          <span className="inline-flex items-center gap-1">
                            <Users size={13} aria-hidden="true" />
                            Up to {room.maxOccupancy} guests
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{room.bedConfiguration}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{room.roomSizeSqM} m²</span>
                        </div>

                        <p className="text-sm text-[#252923]/75 leading-relaxed">{room.description}</p>
                        <p className="text-xs text-[#252923]/60">{room.amenities.join(' · ')}</p>
                      </div>

                      <div className="pt-3 border-t border-[#252923]/10 flex flex-wrap items-center justify-between gap-3">
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            soldOut ? 'text-[#B77B5C]' : 'text-[#727C62]'
                          }`}
                        >
                          {room.availableRooms === 0
                            ? 'Sold out for selected dates'
                            : `${room.availableRooms} of ${room.totalInventory} remaining`}
                        </span>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedRoomId(room.id)}
                            className="px-4 py-2 text-xs font-medium border border-[#252923]/25 text-[#252923] hover:bg-[#F7F5F0] cursor-pointer"
                          >
                            {isSelected ? 'Selected' : 'Preview total'}
                          </button>
                          <button
                            type="button"
                            disabled={soldOut || nights < 1}
                            onClick={() => goToBooking(room.id)}
                            className="px-5 py-2 text-xs font-medium bg-[#252923] text-[#FFFFFF] hover:bg-[#353b32] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                          >
                            Reserve room
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* House Policies & Location */}
          <section className="pt-10 border-t border-[#252923]/12 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="font-serif text-2xl text-[#252923]">Check-in &amp; policies</h2>
              <div className="space-y-2 text-sm text-[#252923]/80">
                <p className="flex items-center gap-2">
                  <Clock size={14} className="text-[#727C62]" />
                  <span>
                    Check-in from <strong className="tabular-nums">{hotel.checkInTime}</strong> · Check-out by{' '}
                    <strong className="tabular-nums">{hotel.checkOutTime}</strong>
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <ShieldCheck size={14} className="text-[#727C62] mt-1 shrink-0" />
                  <span>{hotel.cancellationPolicy}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-2xl text-[#252923]">Location</h2>
              <p className="text-sm text-[#252923]/80">{hotel.address}</p>
              <p className="text-xs text-[#727C62] tabular-nums">
                Coordinates: {hotel.coordinatesLabel}
              </p>
            </div>
          </section>

          {/* Guest Reviews */}
          <section className="pt-10 border-t border-[#252923]/12 space-y-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-3xl text-[#252923]">Guest reviews</h2>
              {hotel.averageRating !== null && (
                <p className="text-sm text-[#252923]/75 tabular-nums">
                  Average {hotel.averageRating.toFixed(1)} / 5 across {hotel.reviewCount}{' '}
                  {hotel.reviewCount === 1 ? 'review' : 'reviews'}
                </p>
              )}
            </div>

            {!hotel.reviews || hotel.reviews.length === 0 ? (
              <p className="text-sm text-[#252923]/70 bg-[#FFFFFF] border border-[#252923]/12 p-6">
                This property recently joined Stayora. Guest reviews will appear here after the first completed stays.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {hotel.reviews.map((rev) => (
                  <article key={rev.id} className="bg-[#FFFFFF] border border-[#252923]/12 p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#727C62]">
                      <span>
                        {rev.guestName} · {rev.originCity}
                      </span>
                      <span className="tabular-nums">{rev.reviewDate}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-[#252923] tabular-nums">
                      <Star size={13} className="fill-[#B77B5C] text-[#B77B5C]" aria-hidden="true" />
                      <span>{rev.rating}.0</span>
                      <span className="mx-1">·</span>
                      <span>{rev.title}</span>
                    </div>
                    <p className="text-sm text-[#252923]/80 leading-relaxed">{rev.content}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Desktop Booking Panel */}
        <aside className="lg:sticky lg:top-24 bg-[#FFFFFF] border border-[#252923]/15 p-6 space-y-5">
          <div className="border-b border-[#252923]/10 pb-4">
            <p className="text-xs uppercase tracking-wider text-[#727C62] font-medium">
              Check availability
            </p>
            <p className="font-serif text-2xl text-[#252923] mt-1">
              {selectedRoom ? selectedRoom.name : 'Select a room'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="detail-checkin" className="block text-[11px] uppercase tracking-wider text-[#252923]/65 mb-1">
                Check-in
              </label>
              <input
                id="detail-checkin"
                type="date"
                min={todayISO()}
                value={checkIn}
                onChange={(e) => {
                  const v = e.target.value;
                  setCheckIn(v);
                  if (v >= checkOut) {
                    const dt = new Date(`${v}T00:00:00Z`);
                    dt.setUTCDate(dt.getUTCDate() + 2);
                    setCheckOut(dt.toISOString().slice(0, 10));
                  }
                }}
                className="w-full px-3 py-2 border border-[#252923]/20 text-sm tabular-nums bg-[#F7F5F0]/50 focus:outline-none focus:border-[#252923]"
              />
            </div>
            <div>
              <label htmlFor="detail-checkout" className="block text-[11px] uppercase tracking-wider text-[#252923]/65 mb-1">
                Check-out
              </label>
              <input
                id="detail-checkout"
                type="date"
                min={checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-3 py-2 border border-[#252923]/20 text-sm tabular-nums bg-[#F7F5F0]/50 focus:outline-none focus:border-[#252923]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label htmlFor="detail-adults" className="block text-[11px] uppercase tracking-wider text-[#252923]/65 mb-1">
                Adults
              </label>
              <input
                id="detail-adults"
                type="number"
                min={1}
                max={12}
                value={adults}
                onChange={(e) => setAdults(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-[#252923]/20 text-sm tabular-nums bg-[#F7F5F0]/50 focus:outline-none focus:border-[#252923]"
              />
            </div>
            <div>
              <label htmlFor="detail-children" className="block text-[11px] uppercase tracking-wider text-[#252923]/65 mb-1">
                Children
              </label>
              <input
                id="detail-children"
                type="number"
                min={0}
                max={8}
                value={children}
                onChange={(e) => setChildren(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-[#252923]/20 text-sm tabular-nums bg-[#F7F5F0]/50 focus:outline-none focus:border-[#252923]"
              />
            </div>
            <div>
              <label htmlFor="detail-rooms" className="block text-[11px] uppercase tracking-wider text-[#252923]/65 mb-1">
                Rooms
              </label>
              <input
                id="detail-rooms"
                type="number"
                min={1}
                max={6}
                value={roomsCount}
                onChange={(e) => setRoomsCount(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 border border-[#252923]/20 text-sm tabular-nums bg-[#F7F5F0]/50 focus:outline-none focus:border-[#252923]"
              />
            </div>
          </div>

          {hotel.rooms && hotel.rooms.length > 0 && (
            <div>
              <label htmlFor="detail-room-select" className="block text-[11px] uppercase tracking-wider text-[#252923]/65 mb-1">
                Room category
              </label>
              <select
                id="detail-room-select"
                value={selectedRoomId || ''}
                onChange={(e) => setSelectedRoomId(Number(e.target.value))}
                className="w-full px-3 py-2.5 border border-[#252923]/20 text-sm bg-[#FFFFFF] focus:outline-none focus:border-[#252923]"
              >
                {hotel.rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {formatCurrencyINR(r.basePrice)}/night ({r.availableRooms} open)
                  </option>
                ))}
              </select>
            </div>
          )}

          {selectedRoom && nights > 0 && (
            <div className="pt-4 border-t border-[#252923]/10 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between text-[#252923]/80">
                <span>
                  {formatCurrencyINR(selectedRoom.basePrice)} × {nights} night{nights > 1 ? 's' : ''} × {roomsCount} room{roomsCount > 1 ? 's' : ''}
                </span>
                <span>{formatCurrencyINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#252923]/70">
                <span>Taxes &amp; hospitality fees (18%)</span>
                <span>{formatCurrencyINR(estimatedTax)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base text-[#252923] pt-2 border-t border-[#252923]/10">
                <span>Total</span>
                <span>{formatCurrencyINR(subtotal + estimatedTax)}</span>
              </div>
            </div>
          )}

          {capacityExceeded && selectedRoom && (
            <p className="text-xs text-[#B77B5C]">
              {totalGuests} guests exceeds capacity for {roomsCount} {selectedRoom.name} ({selectedRoom.maxOccupancy * roomsCount} max). Add another room or choose a larger suite.
            </p>
          )}
          {insufficientInventory && selectedRoom && (
            <p className="text-xs text-[#B77B5C]">
              Only {selectedRoom.availableRooms} room(s) remaining for these dates.
            </p>
          )}

          <button
            type="button"
            disabled={!selectedRoom || nights < 1 || capacityExceeded || insufficientInventory}
            onClick={() => selectedRoom && goToBooking(selectedRoom.id)}
            className="w-full py-3.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] transition-colors disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            Continue to reservation
          </button>
        </aside>
      </div>
    </div>
  );
}

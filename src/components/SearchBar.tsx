import { useState, useRef, useEffect } from 'react';
import { ArrowRight, Calendar, ChevronDown, MapPin, Minus, Plus, Users } from 'lucide-react';
import type { Destination, SearchQueryState } from '../types/stayora';
import { todayISO } from '../utils/formatters';

interface SearchBarProps {
  destinations: Destination[];
  initialValue: SearchQueryState;
  onSearch: (query: SearchQueryState) => void;
  variant?: 'hero' | 'compact';
}

export function SearchBar({
  destinations,
  initialValue,
  onSearch,
  variant = 'hero',
}: SearchBarProps) {
  const [destination, setDestination] = useState(initialValue.destination);
  const [checkIn, setCheckIn] = useState(initialValue.checkIn);
  const [checkOut, setCheckOut] = useState(initialValue.checkOut);
  const [adults, setAdults] = useState(initialValue.adults || 2);
  const [children, setChildren] = useState(initialValue.children || 0);
  const [rooms, setRooms] = useState(initialValue.rooms || 1);
  const [guestMenuOpen, setGuestMenuOpen] = useState(false);
  const [dateError, setDateError] = useState('');
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDestination(initialValue.destination);
    setCheckIn(initialValue.checkIn);
    setCheckOut(initialValue.checkOut);
    setAdults(initialValue.adults || 2);
    setChildren(initialValue.children || 0);
    setRooms(initialValue.rooms || 1);
  }, [initialValue]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setGuestMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const minDate = todayISO();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkIn && checkOut && checkOut <= checkIn) {
      setDateError('Check-out must be after check-in.');
      return;
    }
    setDateError('');
    setGuestMenuOpen(false);
    onSearch({ destination, checkIn, checkOut, adults, children, rooms });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-[#FFFFFF] border border-[#252923]/15 ${
        variant === 'hero' ? 'shadow-sm' : ''
      }`}
      aria-label="Search hotels"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.25fr_auto] divide-y md:divide-y-0 md:divide-x divide-[#252923]/12">
        {/* Destination */}
        <div className="px-4 py-3.5 flex flex-col justify-center">
          <label
            htmlFor={`search-dest-${variant}`}
            className="text-[11px] font-medium tracking-wider uppercase text-[#727C62] mb-1 flex items-center gap-1.5"
          >
            <MapPin size={12} aria-hidden="true" />
            <span>Destination</span>
          </label>
          <select
            id={`search-dest-${variant}`}
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-[#252923] focus:outline-none cursor-pointer"
          >
            <option value="">All destinations</option>
            {destinations.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name} — {d.region}
              </option>
            ))}
          </select>
        </div>

        {/* Check-in */}
        <div className="px-4 py-3.5 flex flex-col justify-center">
          <label
            htmlFor={`search-checkin-${variant}`}
            className="text-[11px] font-medium tracking-wider uppercase text-[#727C62] mb-1 flex items-center gap-1.5"
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Check-in</span>
          </label>
          <input
            id={`search-checkin-${variant}`}
            type="date"
            min={minDate}
            value={checkIn}
            onChange={(e) => {
              const nextIn = e.target.value;
              setCheckIn(nextIn);
              setDateError('');
              if (checkOut && nextIn >= checkOut) {
                const dt = new Date(`${nextIn}T00:00:00Z`);
                dt.setUTCDate(dt.getUTCDate() + 2);
                setCheckOut(dt.toISOString().slice(0, 10));
              }
            }}
            className="w-full bg-transparent text-sm font-medium text-[#252923] tabular-nums focus:outline-none"
          />
        </div>

        {/* Check-out */}
        <div className="px-4 py-3.5 flex flex-col justify-center">
          <label
            htmlFor={`search-checkout-${variant}`}
            className="text-[11px] font-medium tracking-wider uppercase text-[#727C62] mb-1 flex items-center gap-1.5"
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Check-out</span>
          </label>
          <input
            id={`search-checkout-${variant}`}
            type="date"
            min={checkIn || minDate}
            value={checkOut}
            onChange={(e) => {
              setCheckOut(e.target.value);
              setDateError('');
            }}
            className="w-full bg-transparent text-sm font-medium text-[#252923] tabular-nums focus:outline-none"
          />
        </div>

        {/* Guests & Rooms */}
        <div className="relative px-4 py-3.5 flex flex-col justify-center" ref={popoverRef}>
          <span className="text-[11px] font-medium tracking-wider uppercase text-[#727C62] mb-1 flex items-center gap-1.5">
            <Users size={12} aria-hidden="true" />
            <span>Guests &amp; rooms</span>
          </span>
          <button
            type="button"
            onClick={() => setGuestMenuOpen((o) => !o)}
            className="w-full flex items-center justify-between text-left text-sm font-medium text-[#252923] tabular-nums cursor-pointer focus:outline-none"
            aria-expanded={guestMenuOpen}
          >
            <span className="truncate">
              {adults} adult{adults > 1 ? 's' : ''}, {children} child{children === 1 ? '' : 'ren'}, {rooms} room{rooms > 1 ? 's' : ''}
            </span>
            <ChevronDown size={15} className="shrink-0 ml-2 text-[#252923]/60" />
          </button>

          {guestMenuOpen && (
            <div className="absolute left-0 right-0 md:right-auto md:w-72 top-full mt-2 bg-[#FFFFFF] border border-[#252923]/15 shadow-lg p-4 z-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#252923]">Adults</p>
                  <p className="text-xs text-[#252923]/60">Age 13+</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    className="w-8 h-8 border border-[#252923]/20 flex items-center justify-center hover:bg-[#F7F5F0] cursor-pointer"
                    aria-label="Decrease adults"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-5 text-center text-sm tabular-nums font-medium">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(12, a + 1))}
                    className="w-8 h-8 border border-[#252923]/20 flex items-center justify-center hover:bg-[#F7F5F0] cursor-pointer"
                    aria-label="Increase adults"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#252923]">Children</p>
                  <p className="text-xs text-[#252923]/60">Ages 0–12</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.max(0, c - 1))}
                    className="w-8 h-8 border border-[#252923]/20 flex items-center justify-center hover:bg-[#F7F5F0] cursor-pointer"
                    aria-label="Decrease children"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-5 text-center text-sm tabular-nums font-medium">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren((c) => Math.min(8, c + 1))}
                    className="w-8 h-8 border border-[#252923]/20 flex items-center justify-center hover:bg-[#F7F5F0] cursor-pointer"
                    aria-label="Increase children"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#252923]">Rooms</p>
                  <p className="text-xs text-[#252923]/60">Suites or cabins</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRooms((r) => Math.max(1, r - 1))}
                    className="w-8 h-8 border border-[#252923]/20 flex items-center justify-center hover:bg-[#F7F5F0] cursor-pointer"
                    aria-label="Decrease rooms"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-5 text-center text-sm tabular-nums font-medium">{rooms}</span>
                  <button
                    type="button"
                    onClick={() => setRooms((r) => Math.min(6, r + 1))}
                    className="w-8 h-8 border border-[#252923]/20 flex items-center justify-center hover:bg-[#F7F5F0] cursor-pointer"
                    aria-label="Increase rooms"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGuestMenuOpen(false)}
                className="w-full py-2 text-xs font-medium bg-[#F7F5F0] text-[#252923] border border-[#252923]/15 hover:bg-[#EBE6DC] cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="p-2 flex items-center">
          <button
            type="submit"
            className="w-full lg:w-auto h-full min-h-[44px] px-7 bg-[#252923] text-[#FFFFFF] hover:bg-[#353b32] transition-colors text-sm font-medium inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Search</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {dateError && (
        <p className="px-4 py-2 text-xs text-[#B77B5C] border-t border-[#252923]/10">
          {dateError}
        </p>
      )}
    </form>
  );
}

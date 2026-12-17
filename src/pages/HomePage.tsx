import { useEffect, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { StayoraImage } from '../components/StayoraImage';
import { stayoraApi } from '../services/stayoraApi';
import type { Destination, Hotel, SearchQueryState, SiteSettings } from '../types/stayora';
import { defaultDates, formatCurrencyINR } from '../utils/formatters';

interface HomePageProps {
  siteSettings: SiteSettings | null;
  onNavigate: (path: string) => void;
}

export function HomePage({ siteSettings, onNavigate }: HomePageProps) {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [featuredHotels, setFeaturedHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const initialDates = defaultDates();

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      stayoraApi.getDestinations(true),
      stayoraApi.searchHotels({ featured: true, pageSize: 6 }),
    ])
      .then(([dests, hotelsRes]) => {
        if (!active) return;
        setDestinations(dests);
        setFeaturedHotels(hotelsRes.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load curated stays.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (query: SearchQueryState) => {
    const params = new URLSearchParams();
    if (query.destination) params.set('destination', query.destination);
    if (query.checkIn) params.set('checkIn', query.checkIn);
    if (query.checkOut) params.set('checkOut', query.checkOut);
    params.set('adults', String(query.adults));
    params.set('children', String(query.children));
    params.set('rooms', String(query.rooms));
    onNavigate(`/hotels?${params.toString()}`);
  };

  const heroImage =
    siteSettings?.heroImage || '/src/assets/images/hero_stayora_sanctuary_1797517400218.jpg';

  return (
    <div>
      {/* Editorial Asymmetric Hero */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-8">
            <div className="space-y-6">
              <p className="text-xs uppercase tracking-[0.16em] text-[#727C62] font-medium">
                Curated Hospitality Portfolio
              </p>
              <h1 className="font-serif text-[44px] sm:text-[54px] lg:text-[62px] leading-[1.03] font-medium text-[#252923] tracking-tight max-w-lg">
                {siteSettings?.heroHeadline || 'Find a stay worth travelling for.'}
              </h1>
              <p className="text-base sm:text-[17px] text-[#252923]/75 leading-relaxed max-w-md">
                {siteSettings?.heroSubheadline ||
                  'Architect-restored heritage houses, misty ridge estates, and coastal villas chosen for proportion, stillness, and sense of place.'}
              </p>
            </div>

            <div className="pt-8 lg:pt-14 flex items-center gap-6 text-xs text-[#252923]/60">
              <span>5 regions</span>
              <span aria-hidden="true">·</span>
              <span>8 independent properties</span>
              <span aria-hidden="true">·</span>
              <span>Direct reservations</span>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[420px] lg:min-h-[480px]">
            <StayoraImage
              src={heroImage}
              alt="Sunlit boutique hotel suite with warm oak panelling and linen bedding"
              className="w-full h-full object-cover"
              label="Stayora Sanctuary"
            />
          </div>
        </div>

        {/* Overlapping Search Bar */}
        <div className="relative z-20 lg:-mt-9 max-w-[1140px] mx-auto mt-6">
          <SearchBar
            destinations={destinations}
            initialValue={{
              destination: '',
              checkIn: initialDates.checkIn,
              checkOut: initialDates.checkOut,
              adults: 2,
              children: 0,
              rooms: 1,
            }}
            onSearch={handleSearch}
            variant="hero"
          />
        </div>
      </section>

      {error && (
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-6">
          <p className="text-sm text-[#B77B5C] bg-[#FFFFFF] border border-[#252923]/15 px-5 py-4">
            {error}
          </p>
        </div>
      )}

      {/* Featured Destinations */}
      <section id="destinations" className="max-w-[1320px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#252923]/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-2">
              Destinations
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252923]">
              Five landscapes, slowly explored
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/hotels')}
            className="text-sm font-medium text-[#252923] inline-flex items-center gap-2 hover:text-[#B77B5C] transition-colors cursor-pointer"
          >
            <span>Browse all properties</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 bg-[#EBE6DC] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top 2 Asymmetric Lead Destinations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {destinations.slice(0, 2).map((dest) => (
                <button
                  key={dest.slug}
                  type="button"
                  onClick={() => onNavigate(`/hotels?destination=${dest.slug}`)}
                  className="group text-left cursor-pointer focus:outline-none"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EBE6DC] mb-4">
                    <StayoraImage
                      src={dest.coverImage}
                      alt={`${dest.name} — ${dest.region}`}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#727C62] mb-1.5">
                    <span>{dest.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dest.bestSeason}</span>
                    {dest.hotelCount !== undefined && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{dest.hotelCount} stays</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#252923] group-hover:text-[#B77B5C] transition-colors">
                    {dest.name}
                  </h3>
                  <p className="text-sm text-[#252923]/75 mt-1.5 leading-relaxed max-w-lg">
                    {dest.description}
                  </p>
                </button>
              ))}
            </div>

            {/* Bottom 3 Destinations */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
              {destinations.slice(2, 5).map((dest) => (
                <button
                  key={dest.slug}
                  type="button"
                  onClick={() => onNavigate(`/hotels?destination=${dest.slug}`)}
                  className="group text-left cursor-pointer focus:outline-none"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EBE6DC] mb-4">
                    <StayoraImage
                      src={dest.coverImage}
                      alt={`${dest.name} — ${dest.region}`}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#727C62] mb-1">
                    <span>{dest.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dest.bestSeason}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#252923] group-hover:text-[#B77B5C] transition-colors">
                    {dest.name}
                  </h3>
                  <p className="text-sm text-[#252923]/75 mt-1 leading-relaxed">
                    {dest.tagline}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Featured Stays */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-t border-[#252923]/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-2">
              Featured Stays
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252923]">
              Properties with a point of view
            </h2>
          </div>
          <p className="text-xs text-[#252923]/60 max-w-xs">
            Illustrative sample portfolio — rates shown in INR per night before applicable hospitality taxes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredHotels.map((hotel) => (
            <article
              key={hotel.id}
              className="group bg-[#FFFFFF] border border-[#252923]/10 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate(`/hotels/${hotel.slug}`)}
                  className="block w-full aspect-[4/3] overflow-hidden bg-[#EBE6DC] cursor-pointer"
                >
                  <StayoraImage
                    src={hotel.mainImage}
                    alt={`${hotel.name} in ${hotel.destinationName}`}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </button>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#727C62]">
                    <span>{hotel.destinationName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{hotel.category}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#252923] leading-snug">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/hotels/${hotel.slug}`)}
                      className="text-left hover:text-[#B77B5C] transition-colors cursor-pointer"
                    >
                      {hotel.name}
                    </button>
                  </h3>
                  <p className="text-sm text-[#252923]/75 leading-relaxed line-clamp-2">
                    {hotel.editorialNote}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[#252923]/10 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#252923] tabular-nums">
                    From {formatCurrencyINR(hotel.startingPrice)}{' '}
                    <span className="font-normal text-[#252923]/60">/ night</span>
                  </p>
                  {hotel.averageRating !== null ? (
                    <p className="text-xs text-[#252923]/65 flex items-center gap-1 mt-0.5 tabular-nums">
                      <Star size={11} className="fill-[#B77B5C] text-[#B77B5C]" aria-hidden="true" />
                      <span>
                        {hotel.averageRating.toFixed(1)} · {hotel.reviewCount}{' '}
                        {hotel.reviewCount === 1 ? 'review' : 'reviews'}
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs text-[#727C62] mt-0.5">New listing</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/hotels/${hotel.slug}`)}
                  className="text-sm font-medium text-[#252923] border-b border-[#252923]/40 hover:border-[#B77B5C] hover:text-[#B77B5C] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View property
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why Stayora */}
      <section className="bg-[#FFFFFF] border-y border-[#252923]/10 py-16 sm:py-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-12">
            <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-2">
              Why Stayora
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252923]">
              Built for travellers who care where they wake up
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t border-[#252923]/10 pt-10">
            <div className="space-y-3">
              <p className="font-serif text-2xl text-[#B77B5C]">01. Architectural curation</p>
              <p className="text-sm text-[#252923]/75 leading-relaxed">
                Every house, bungalow, and estate is chosen for natural light, honest regional materials, and unhurried scale—typically eight to twenty-four rooms.
              </p>
            </div>
            <div className="space-y-3">
              <p className="font-serif text-2xl text-[#B77B5C]">02. Live room inventory</p>
              <p className="text-sm text-[#252923]/75 leading-relaxed">
                Room availability is verified night-by-night against existing confirmed reservations before confirmation, preventing overlapping double-bookings.
              </p>
            </div>
            <div className="space-y-3">
              <p className="font-serif text-2xl text-[#B77B5C]">03. Direct terms &amp; clarity</p>
              <p className="text-sm text-[#252923]/75 leading-relaxed">
                Transparent nightly pricing with hospitality taxes itemised up front, clear cancellation windows, and direct concierge contact on every itinerary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Journal Section */}
      {siteSettings?.editorialStories && siteSettings.editorialStories.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-2">
                Field Notes
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#252923]">
                Places, craft &amp; seasonal architecture
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="text-sm font-medium text-[#252923] inline-flex items-center gap-2 hover:text-[#B77B5C] transition-colors cursor-pointer"
            >
              <span>Read our story</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {siteSettings.editorialStories.map((story) => (
              <article key={story.id} className="group flex flex-col justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/hotels/${story.hotelSlug}`)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#EBE6DC] mb-4 cursor-pointer"
                  >
                    <StayoraImage
                      src={story.image}
                      alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </button>
                  <div className="flex items-center gap-2 text-xs text-[#727C62] mb-2">
                    <span>{story.kicker}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.readTime}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#252923] leading-snug mb-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/hotels/${story.hotelSlug}`)}
                      className="text-left hover:text-[#B77B5C] transition-colors cursor-pointer"
                    >
                      {story.title}
                    </button>
                  </h3>
                  <p className="text-sm text-[#252923]/75 leading-relaxed">
                    {story.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

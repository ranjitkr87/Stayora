import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, Star, X } from 'lucide-react';
import { SearchBar } from '../components/SearchBar';
import { StayoraImage } from '../components/StayoraImage';
import { stayoraApi } from '../services/stayoraApi';
import type { Destination, Hotel, SearchQueryState } from '../types/stayora';
import { countNights, defaultDates, formatCurrencyINR } from '../utils/formatters';

interface HotelsPageProps {
  queryString: string;
  onNavigate: (path: string) => void;
}

export function HotelsPage({ queryString, onNavigate }: HotelsPageProps) {
  const urlParams = useMemo(() => new URLSearchParams(queryString), [queryString]);
  const fallbackDates = useMemo(() => defaultDates(), []);

  const searchState: SearchQueryState = useMemo(
    () => ({
      destination: urlParams.get('destination') || '',
      checkIn: urlParams.get('checkIn') || fallbackDates.checkIn,
      checkOut: urlParams.get('checkOut') || fallbackDates.checkOut,
      adults: Number(urlParams.get('adults') || 2),
      children: Number(urlParams.get('children') || 0),
      rooms: Number(urlParams.get('rooms') || 1),
    }),
    [urlParams, fallbackDates]
  );

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [availableCategories, setAvailableCategories] = useState<string[]>([]);
  const [availableAmenities, setAvailableAmenities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter state
  const [maxPrice, setMaxPrice] = useState<number>(45000);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [offersOnly, setOffersOnly] = useState<boolean>(urlParams.get('offersOnly') === 'true');
  const [sort, setSort] = useState<string>('recommended');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setOffersOnly(urlParams.get('offersOnly') === 'true');
  }, [urlParams]);

  useEffect(() => {
    stayoraApi.getDestinations().then(setDestinations).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const totalGuests = searchState.adults + searchState.children;
    stayoraApi
      .searchHotels({
        destination: searchState.destination,
        checkIn: searchState.checkIn,
        checkOut: searchState.checkOut,
        guests: totalGuests,
        rooms: searchState.rooms,
        maxPrice,
        category: selectedCategories.join(','),
        amenities: selectedAmenities.join(','),
        minRating: minRating > 0 ? minRating : undefined,
        offersOnly: offersOnly ? 'true' : undefined,
        sort,
      })
      .then((res) => {
        if (!active) return;
        setHotels(res.data);
        setAvailableCategories(res.meta.availableCategories || []);
        setAvailableAmenities(res.meta.availableAmenities || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load hotels.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchState, maxPrice, selectedCategories, selectedAmenities, minRating, offersOnly, sort]);

  const handleSearchUpdate = (next: SearchQueryState) => {
    const params = new URLSearchParams();
    if (next.destination) params.set('destination', next.destination);
    if (next.checkIn) params.set('checkIn', next.checkIn);
    if (next.checkOut) params.set('checkOut', next.checkOut);
    params.set('adults', String(next.adults));
    params.set('children', String(next.children));
    params.set('rooms', String(next.rooms));
    if (offersOnly) params.set('offersOnly', 'true');
    onNavigate(`/hotels?${params.toString()}`);
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setMaxPrice(45000);
    setSelectedCategories([]);
    setSelectedAmenities([]);
    setMinRating(0);
    setOffersOnly(false);
    setSort('recommended');
    if (urlParams.get('offersOnly')) {
      const p = new URLSearchParams(urlParams);
      p.delete('offersOnly');
      onNavigate(`/hotels?${p.toString()}`);
    }
  };

  const nights = countNights(searchState.checkIn, searchState.checkOut);
  const activeDestinationObj = destinations.find((d) => d.slug === searchState.destination);

  const buildDetailUrl = (slug: string) => {
    const p = new URLSearchParams();
    if (searchState.checkIn) p.set('checkIn', searchState.checkIn);
    if (searchState.checkOut) p.set('checkOut', searchState.checkOut);
    p.set('adults', String(searchState.adults));
    p.set('children', String(searchState.children));
    p.set('rooms', String(searchState.rooms));
    return `/hotels/${slug}?${p.toString()}`;
  };

  const FilterPanelContent = (
    <div className="space-y-7">
      <div className="flex items-center justify-between border-b border-[#252923]/12 pb-3">
        <h2 className="font-serif text-2xl text-[#252923]">Filter stays</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-[#B77B5C] hover:underline cursor-pointer"
        >
          Reset all
        </button>
      </div>

      {/* Price Ceiling */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="price-range" className="text-xs uppercase tracking-wider font-medium text-[#252923]">
            Max nightly rate
          </label>
          <span className="text-sm font-medium text-[#252923] tabular-nums">
            {formatCurrencyINR(maxPrice)}
          </span>
        </div>
        <input
          id="price-range"
          type="range"
          min={10000}
          max={45000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#252923] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#252923]/55 tabular-nums">
          <span>₹10,000</span>
          <span>₹45,000+</span>
        </div>
      </div>

      {/* Property Category */}
      <div className="space-y-2.5 pt-2 border-t border-[#252923]/10">
        <p className="text-xs uppercase tracking-wider font-medium text-[#252923]">
          Property type
        </p>
        <div className="space-y-2">
          {availableCategories.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 text-sm text-[#252923]/85 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat)}
                onChange={() => toggleCategory(cat)}
                className="w-4 h-4 accent-[#252923]"
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2.5 pt-2 border-t border-[#252923]/10">
        <p className="text-xs uppercase tracking-wider font-medium text-[#252923]">
          Guest rating
        </p>
        <div className="space-y-2">
          {[
            { label: 'Any rating', value: 0 },
            { label: '4.0 and above', value: 4 },
            { label: '4.5 and above', value: 4.5 },
          ].map((opt) => (
            <label key={opt.value} className="flex items-center gap-2.5 text-sm text-[#252923]/85 cursor-pointer">
              <input
                type="radio"
                name="min-rating"
                checked={minRating === opt.value}
                onChange={() => setMinRating(opt.value)}
                className="w-4 h-4 accent-[#252923]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Offers */}
      <div className="space-y-2.5 pt-2 border-t border-[#252923]/10">
        <label className="flex items-center gap-2.5 text-sm text-[#252923]/85 cursor-pointer">
          <input
            type="checkbox"
            checked={offersOnly}
            onChange={(e) => setOffersOnly(e.target.checked)}
            className="w-4 h-4 accent-[#252923]"
          />
          <span>Direct stay offers only</span>
        </label>
      </div>

      {/* Amenities */}
      <div className="space-y-2.5 pt-2 border-t border-[#252923]/10">
        <p className="text-xs uppercase tracking-wider font-medium text-[#252923]">
          Amenities
        </p>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {availableAmenities.slice(0, 12).map((amenity) => (
            <label key={amenity} className="flex items-center gap-2.5 text-sm text-[#252923]/85 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
                className="w-4 h-4 accent-[#252923]"
              />
              <span>{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
      {/* Top Search Bar */}
      <div className="mb-8">
        <SearchBar
          destinations={destinations}
          initialValue={searchState}
          onSearch={handleSearchUpdate}
          variant="compact"
        />
      </div>

      {/* Page Heading & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#252923]/12 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-1">
            {activeDestinationObj ? activeDestinationObj.region : 'Curated Collection'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#252923]">
            {activeDestinationObj
              ? `Stays in ${activeDestinationObj.name}`
              : offersOnly
                ? 'Stays with direct privileges'
                : 'Discover all curated stays'}
          </h1>
          <p className="text-sm text-[#252923]/70 mt-1 tabular-nums">
            {loading
              ? 'Checking availability...'
              : `${hotels.length} ${hotels.length === 1 ? 'property' : 'properties'} available`}
            {nights > 0 ? ` · ${nights} night${nights > 1 ? 's' : ''}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm font-medium cursor-pointer"
          >
            <SlidersHorizontal size={15} />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 bg-[#FFFFFF] border border-[#252923]/15 px-3.5 py-2">
            <label htmlFor="sort-select" className="text-xs text-[#252923]/60 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="text-sm font-medium text-[#252923] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Guest Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Split: Left Sidebar Filters + Right Property List */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-10 items-start">
        <aside className="hidden lg:block bg-[#FFFFFF] border border-[#252923]/12 p-6 sticky top-24">
          {FilterPanelContent}
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 bg-[#252923]/55 lg:hidden flex justify-end">
            <div className="bg-[#F7F5F0] w-full max-w-sm h-full overflow-y-auto p-6 relative">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="absolute top-5 right-5 text-[#252923] cursor-pointer"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
              <div className="pt-4">{FilterPanelContent}</div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full mt-6 py-3 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
              >
                Show {hotels.length} stays
              </button>
            </div>
          </div>
        )}

        {/* Hotel Listings */}
        <div className="space-y-6">
          {error && (
            <div className="bg-[#FFFFFF] border border-[#B77B5C] p-6 text-sm text-[#B77B5C]">
              {error}
            </div>
          )}

          {loading && (
            <div className="space-y-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-56 bg-[#EBE6DC] animate-pulse" />
              ))}
            </div>
          )}

          {!loading && !error && hotels.length === 0 && (
            <div className="bg-[#FFFFFF] border border-[#252923]/12 p-10 text-center space-y-4">
              <h2 className="font-serif text-3xl text-[#252923]">
                No properties match these criteria
              </h2>
              <p className="text-sm text-[#252923]/70 max-w-md mx-auto">
                Try widening your nightly budget, adjusting guest count, or clearing amenity filters to view available stays.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            hotels.map((hotel) => (
              <article
                key={hotel.id}
                className="bg-[#FFFFFF] border border-[#252923]/12 grid grid-cols-1 md:grid-cols-[280px_1fr_215px] overflow-hidden"
              >
                {/* Photography */}
                <button
                  type="button"
                  onClick={() => onNavigate(buildDetailUrl(hotel.slug))}
                  className="aspect-[4/3] md:aspect-auto md:h-full overflow-hidden bg-[#EBE6DC] cursor-pointer"
                >
                  <StayoraImage
                    src={hotel.mainImage}
                    alt={`${hotel.name} in ${hotel.destinationName}`}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </button>

                {/* Property Details */}
                <div className="p-6 flex flex-col justify-between gap-4">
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
                    <h2 className="font-serif text-2xl sm:text-[28px] leading-tight text-[#252923]">
                      <button
                        type="button"
                        onClick={() => onNavigate(buildDetailUrl(hotel.slug))}
                        className="text-left hover:text-[#B77B5C] transition-colors cursor-pointer"
                      >
                        {hotel.name}
                      </button>
                    </h2>
                    <p className="text-xs text-[#252923]/60">{hotel.address}</p>
                    <p className="text-sm text-[#252923]/80 leading-relaxed line-clamp-2 pt-1">
                      {hotel.description}
                    </p>
                  </div>

                  <p className="text-xs text-[#252923]/65 leading-relaxed">
                    {hotel.amenities.slice(0, 5).join(' · ')}
                  </p>
                </div>

                {/* Pricing & Availability */}
                <div className="p-6 border-t md:border-t-0 md:border-l border-[#252923]/10 flex flex-row md:flex-col justify-between items-end gap-4 bg-[#FAF9F6]">
                  <div className="text-left md:text-right">
                    {hotel.averageRating !== null ? (
                      <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252923] tabular-nums">
                        <Star size={13} className="fill-[#B77B5C] text-[#B77B5C]" aria-hidden="true" />
                        <span>{hotel.averageRating.toFixed(1)} / 5</span>
                        <span className="text-xs font-normal text-[#252923]/60">
                          ({hotel.reviewCount})
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-[#727C62] font-medium">New listing</span>
                    )}
                    <p className="text-xs text-[#727C62] mt-1 tabular-nums">
                      {hotel.totalAvailableRooms !== undefined && hotel.totalAvailableRooms > 0
                        ? `${hotel.totalAvailableRooms} rooms open`
                        : 'Limited dates'}
                    </p>
                  </div>

                  <div className="text-right space-y-2.5 w-auto md:w-full">
                    <div>
                      <p className="text-[11px] text-[#252923]/55 uppercase tracking-wider">
                        Starting from
                      </p>
                      <p className="text-xl font-medium text-[#252923] tabular-nums">
                        {formatCurrencyINR(hotel.startingPrice)}
                      </p>
                      <p className="text-xs text-[#252923]/60">
                        per night excl. taxes
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(buildDetailUrl(hotel.slug))}
                      className="w-full px-5 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      View details
                    </button>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </div>
    </div>
  );
}

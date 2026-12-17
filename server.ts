import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  BookingValidationError,
  calculateAvailableRoomsForRange,
  createBookingRecord,
  createContactInquiryRecord,
  createPropertyInquiryRecord,
  enrichHotel,
  enumerateNights,
  loadDatabase,
  saveDatabase,
} from './server/store';

const PORT = Number(process.env.PORT || 3000);
const TAX_RATE = Number(process.env.BOOKING_TAX_RATE || 0.18);

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // --- Strapi-compatible REST API routes (/api/*) ---

  // GET /api/site-setting
  app.get('/api/site-setting', (_req, res) => {
    const state = loadDatabase();
    res.json({ data: state.siteSettings, meta: {} });
  });

  // GET /api/destinations
  app.get('/api/destinations', (req, res) => {
    const state = loadDatabase();
    const featuredOnly = req.query.featured === 'true';
    const items = state.destinations
      .filter((d) => (!featuredOnly ? true : d.featured))
      .map((d) => ({
        ...d,
        hotelCount: state.hotels.filter((h) => h.destinationId === d.id).length,
      }));
    res.json({ data: items, meta: { pagination: { total: items.length } } });
  });

  // GET /api/hotels (supports destination, checkIn, checkOut, guests, rooms, minPrice, maxPrice, category, amenities, minRating, sort, offersOnly, featured, page, pageSize)
  app.get('/api/hotels', (req, res) => {
    const state = loadDatabase();
    const destination = String(req.query.destination || '').trim().toLowerCase();
    const checkIn = req.query.checkIn ? String(req.query.checkIn).trim() : undefined;
    const checkOut = req.query.checkOut ? String(req.query.checkOut).trim() : undefined;
    const guests = req.query.guests ? Number(req.query.guests) : 0;
    const roomsRequested = req.query.rooms ? Number(req.query.rooms) : 1;
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Number.MAX_SAFE_INTEGER;
    const categoryParam = String(req.query.category || '').trim();
    const amenitiesParam = String(req.query.amenities || '').trim();
    const minRating = req.query.minRating ? Number(req.query.minRating) : 0;
    const offersOnly = req.query.offersOnly === 'true';
    const featuredOnly = req.query.featured === 'true';
    const sort = String(req.query.sort || 'recommended');
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 20)));

    const selectedCategories = categoryParam
      ? categoryParam.split(',').map((c) => c.trim()).filter(Boolean)
      : [];
    const selectedAmenities = amenitiesParam
      ? amenitiesParam.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean)
      : [];

    let list = state.hotels
      .map((h) => enrichHotel(state, h.id, checkIn, checkOut, true)!)
      .filter(Boolean);

    if (destination) {
      list = list.filter(
        (h) =>
          h.destinationSlug.toLowerCase() === destination ||
          h.destinationName.toLowerCase().includes(destination) ||
          h.name.toLowerCase().includes(destination) ||
          h.address.toLowerCase().includes(destination)
      );
    }

    if (featuredOnly) {
      list = list.filter((h) => h.featured);
    }

    if (offersOnly) {
      list = list.filter((h) => Boolean(h.offerLabel));
    }

    if (selectedCategories.length > 0) {
      list = list.filter((h) => selectedCategories.includes(h.category));
    }

    if (selectedAmenities.length > 0) {
      list = list.filter((h) => {
        const lowerAmenities = h.amenities.map((a) => a.toLowerCase());
        return selectedAmenities.every((reqAmenity) =>
          lowerAmenities.some((a) => a.includes(reqAmenity))
        );
      });
    }

    if (minRating > 0) {
      list = list.filter((h) => h.averageRating !== null && h.averageRating >= minRating);
    }

    list = list.filter((h) => h.startingPrice >= minPrice && h.startingPrice <= maxPrice);

    // Filter by capacity & availability if guests or dates specified
    if (guests > 0 || (checkIn && checkOut)) {
      list = list.filter((h) => {
        const rooms = h.rooms || [];
        return rooms.some((r) => {
          const capacityOk = guests > 0 ? r.maxOccupancy * Math.max(1, roomsRequested) >= guests : true;
          const inventoryOk = r.availableRooms >= Math.max(1, roomsRequested);
          return capacityOk && inventoryOk;
        });
      });
    }

    if (sort === 'price_asc') {
      list.sort((a, b) => a.startingPrice - b.startingPrice);
    } else if (sort === 'price_desc') {
      list.sort((a, b) => b.startingPrice - a.startingPrice);
    } else if (sort === 'rating_desc') {
      list.sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0));
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
    }

    const total = list.length;
    const start = (page - 1) * pageSize;
    const paged = list.slice(start, start + pageSize);

    res.json({
      data: paged,
      meta: {
        pagination: {
          page,
          pageSize,
          pageCount: Math.max(1, Math.ceil(total / pageSize)),
          total,
        },
        availableCategories: Array.from(new Set(state.hotels.map((h) => h.category))),
        availableAmenities: Array.from(new Set(state.hotels.flatMap((h) => h.amenities))).sort(),
      },
    });
  });

  // GET /api/hotels/:slug
  app.get('/api/hotels/:slug', (req, res) => {
    const state = loadDatabase();
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const checkIn = req.query.checkIn ? String(req.query.checkIn).trim() : undefined;
    const checkOut = req.query.checkOut ? String(req.query.checkOut).trim() : undefined;

    const hotel = state.hotels.find(
      (h) => h.slug.toLowerCase() === slug || String(h.id) === slug
    );
    if (!hotel) {
      res.status(404).json({ error: { status: 404, name: 'NotFoundError', message: 'Hotel not found.' } });
      return;
    }

    const enriched = enrichHotel(state, hotel.id, checkIn, checkOut, true);
    res.json({ data: enriched, meta: {} });
  });

  // GET /api/room-types/:id
  app.get('/api/room-types/:id', (req, res) => {
    const state = loadDatabase();
    const id = Number(req.params.id);
    const checkIn = req.query.checkIn ? String(req.query.checkIn).trim() : undefined;
    const checkOut = req.query.checkOut ? String(req.query.checkOut).trim() : undefined;

    const room = state.roomTypes.find((r) => r.id === id);
    if (!room) {
      res.status(404).json({ error: { status: 404, name: 'NotFoundError', message: 'Room type not found.' } });
      return;
    }
    const hotel = enrichHotel(state, room.hotelId, checkIn, checkOut, false);
    const availableRooms = calculateAvailableRoomsForRange(state, room, checkIn, checkOut);
    const nights = checkIn && checkOut ? enumerateNights(checkIn, checkOut).length : 0;

    res.json({
      data: {
        ...room,
        availableRooms,
        nights,
        taxRate: TAX_RATE,
        hotel,
      },
      meta: {},
    });
  });

  // GET /api/availability
  app.get('/api/availability', (req, res) => {
    const state = loadDatabase();
    const roomId = Number(req.query.roomId);
    const checkIn = String(req.query.checkIn || '').trim();
    const checkOut = String(req.query.checkOut || '').trim();
    const roomsRequested = Math.max(1, Number(req.query.rooms || 1));

    const room = state.roomTypes.find((r) => r.id === roomId);
    if (!room) {
      res.status(404).json({ error: { status: 404, name: 'NotFoundError', message: 'Room not found.' } });
      return;
    }

    const nights = enumerateNights(checkIn, checkOut).length;
    const availableRooms = calculateAvailableRoomsForRange(state, room, checkIn, checkOut);
    const subtotal = nights > 0 ? room.basePrice * nights * roomsRequested : 0;
    const taxesAndFees = Math.round(subtotal * TAX_RATE);

    res.json({
      data: {
        roomId: room.id,
        checkIn,
        checkOut,
        nights,
        totalInventory: room.totalInventory,
        availableRooms,
        canBook: nights > 0 && availableRooms >= roomsRequested,
        pricePerNight: room.basePrice,
        subtotal,
        taxesAndFees,
        totalPrice: subtotal + taxesAndFees,
      },
    });
  });

  // POST /api/bookings
  app.post('/api/bookings', (req, res) => {
    try {
      const booking = createBookingRecord(req.body || {}, TAX_RATE);
      res.status(201).json({ data: booking, meta: {} });
    } catch (err) {
      if (err instanceof BookingValidationError) {
        res.status(err.status).json({
          error: { status: err.status, name: err.code, message: err.message },
        });
        return;
      }
      res.status(500).json({
        error: { status: 500, name: 'InternalServerError', message: 'Unable to process booking.' },
      });
    }
  });

  // GET /api/bookings/:referenceOrId
  app.get('/api/bookings/:referenceOrId', (req, res) => {
    const state = loadDatabase();
    const param = String(req.params.referenceOrId || '').trim();
    const booking = state.bookings.find(
      (b) => b.bookingReference.toUpperCase() === param.toUpperCase() || String(b.id) === param
    );
    if (!booking) {
      res.status(404).json({
        error: { status: 404, name: 'NotFoundError', message: 'Reservation record not found.' },
      });
      return;
    }
    res.json({ data: booking, meta: {} });
  });

  // GET /api/bookings (lookup by guestEmail & bookingReference)
  app.get('/api/bookings', (req, res) => {
    const email = String(req.query.email || '').trim().toLowerCase();
    const reference = String(req.query.reference || '').trim().toUpperCase();
    if (!email || !reference) {
      res.status(400).json({
        error: {
          status: 400,
          name: 'ValidationError',
          message: 'Both email and booking reference are required to view reservations.',
        },
      });
      return;
    }
    const state = loadDatabase();
    const matches = state.bookings.filter(
      (b) => b.guestEmail.toLowerCase() === email && b.bookingReference.toUpperCase() === reference
    );
    res.json({ data: matches, meta: { total: matches.length } });
  });

  // POST /api/contact-inquiries
  app.post('/api/contact-inquiries', (req, res) => {
    try {
      const record = createContactInquiryRecord(req.body || {});
      res.status(201).json({ data: record, meta: {} });
    } catch (err) {
      if (err instanceof BookingValidationError) {
        res.status(err.status).json({
          error: { status: err.status, name: err.code, message: err.message },
        });
        return;
      }
      res.status(500).json({
        error: { status: 500, name: 'InternalServerError', message: 'Failed to submit inquiry.' },
      });
    }
  });

  // POST /api/property-inquiries
  app.post('/api/property-inquiries', (req, res) => {
    try {
      const record = createPropertyInquiryRecord(req.body || {});
      res.status(201).json({ data: record, meta: {} });
    } catch (err) {
      if (err instanceof BookingValidationError) {
        res.status(err.status).json({
          error: { status: err.status, name: err.code, message: err.message },
        });
        return;
      }
      res.status(500).json({
        error: { status: 500, name: 'InternalServerError', message: 'Failed to submit property inquiry.' },
      });
    }
  });

  // POST /api/newsletter
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      res.status(400).json({
        error: { status: 400, name: 'ValidationError', message: 'Please enter a valid email address.' },
      });
      return;
    }
    const state = loadDatabase();
    if (!state.newsletterEmails.includes(email)) {
      state.newsletterEmails.push(email);
      saveDatabase(state);
    }
    res.status(201).json({ data: { email, subscribed: true }, meta: {} });
  });

  // --- Vite / Static Frontend Serving ---
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Stayora server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Stayora server:', err);
  process.exit(1);
});

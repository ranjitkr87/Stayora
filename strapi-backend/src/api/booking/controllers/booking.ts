import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::booking.booking', ({ strapi }) => ({
  async create(ctx) {
    const payload = ctx.request.body?.data || ctx.request.body || {};
    const {
      roomTypeId,
      checkIn,
      checkOut,
      adults = 1,
      children = 0,
      roomsCount = 1,
      guestDetails,
    } = payload;

    if (!roomTypeId || !checkIn || !checkOut || !guestDetails?.fullName || !guestDetails?.email) {
      return ctx.badRequest('Missing required reservation fields.');
    }

    const todayISO = new Date().toISOString().slice(0, 10);
    if (checkIn < todayISO) {
      return ctx.badRequest('Check-in date cannot be in the past.');
    }

    const availability = await strapi
      .service('api::booking.availability')
      .calculateAvailability(roomTypeId, checkIn, checkOut);

    if (!availability) {
      return ctx.notFound('Selected room category not found.');
    }

    const { room, nights, availableRooms } = availability;
    if (nights < 1 || nights > 30) {
      return ctx.badRequest('Stay duration must be between 1 and 30 nights.');
    }

    const totalGuests = Number(adults) + Number(children);
    if (totalGuests > room.maxOccupancy * Number(roomsCount)) {
      return ctx.badRequest(
        `Guest count exceeds maximum occupancy of ${room.maxOccupancy * Number(roomsCount)} for this selection.`
      );
    }

    if (availableRooms < Number(roomsCount)) {
      return ctx.conflict(
        `Only ${availableRooms} room(s) remaining for ${checkIn} to ${checkOut}.`
      );
    }

    const taxRate = Number(process.env.BOOKING_TAX_RATE || 0.18);
    const subtotal = room.basePrice * nights * Number(roomsCount);
    const taxesAndFees = Math.round(subtotal * taxRate);
    const totalPrice = subtotal + taxesAndFees;
    const bookingReference = `STY-${new Date().getUTCFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const created = await strapi.documents('api::booking.booking').create({
      data: {
        bookingReference,
        guestDetails,
        hotel: room.hotel?.documentId,
        roomType: room.documentId,
        checkIn,
        checkOut,
        nights,
        adults: Number(adults),
        children: Number(children),
        roomsCount: Number(roomsCount),
        subtotal,
        taxesAndFees,
        totalPrice,
        bookingStatus: 'confirmed',
      },
      populate: ['hotel', 'roomType', 'guestDetails'],
    });

    return { data: created };
  },

  async findOne(ctx) {
    const { id } = ctx.params;
    const populate: ('hotel' | 'roomType' | 'guestDetails')[] = [
      'hotel',
      'roomType',
      'guestDetails',
    ];

    let booking = await strapi.documents('api::booking.booking').findFirst({
      filters: { bookingReference: { $eq: String(id) } },
      populate,
    });

    if (!booking) {
      booking = await strapi.documents('api::booking.booking').findOne({
        documentId: String(id),
        populate,
      });
    }

    if (!booking) {
      return ctx.notFound('Booking not found.');
    }

    return { data: booking };
  },

  async checkAvailability(ctx) {
    const { roomTypeId, checkIn, checkOut } = ctx.query;
    if (!roomTypeId || !checkIn || !checkOut) {
      return ctx.badRequest('roomTypeId, checkIn, and checkOut query parameters are required.');
    }
    const result = await strapi
      .service('api::booking.availability')
      .calculateAvailability(String(roomTypeId), String(checkIn), String(checkOut));
    if (!result) return ctx.notFound('Room type not found.');
    return { data: result };
  },
}));

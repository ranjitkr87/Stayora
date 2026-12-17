/**
 * Server-authoritative availability & pricing validation for Strapi Booking API.
 */
export function enumerateNights(checkIn: string, checkOut: string): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
    return [];
  }
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  let cursor = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  if (end <= cursor) return [];

  const nights: string[] = [];
  while (cursor < end && nights.length <= 31) {
    nights.push(new Date(cursor).toISOString().slice(0, 10));
    cursor += 86400000;
  }
  return nights;
}

export default ({ strapi }: { strapi: any }) => ({
  async calculateAvailability(roomTypeId: number | string, checkIn: string, checkOut: string) {
    const room = await strapi.documents('api::room-type.room-type').findOne({
      documentId: String(roomTypeId),
      populate: ['hotel'],
    });
    if (!room) {
      return null;
    }

    const nights = enumerateNights(checkIn, checkOut);
    if (nights.length === 0) {
      return { room, nights: 0, availableRooms: room.totalInventory };
    }

    const overlappingBookings = await strapi.documents('api::booking.booking').findMany({
      filters: {
        bookingStatus: { $eq: 'confirmed' },
        roomType: { documentId: { $eq: String(roomTypeId) } },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn },
      },
      limit: 500,
    });

    let peakBooked = 0;
    for (const night of nights) {
      let bookedOnNight = 0;
      for (const b of overlappingBookings) {
        if (b.checkIn <= night && night < b.checkOut) {
          bookedOnNight += Number(b.roomsCount || 1);
        }
      }
      if (bookedOnNight > peakBooked) {
        peakBooked = bookedOnNight;
      }
    }

    return {
      room,
      nights: nights.length,
      availableRooms: Math.max(0, Number(room.totalInventory) - peakBooked),
    };
  },
});

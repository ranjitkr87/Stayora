export default {
  routes: [
    {
      method: 'GET',
      path: '/bookings/availability',
      handler: 'booking.checkAvailability',
      config: { auth: false },
    },
  ],
};

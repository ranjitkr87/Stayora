import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
    title: 'Stayora — Find a stay worth travelling for',
  },
  {
    path: 'hotels',
    loadComponent: () => import('./pages/hotels/hotels.component').then((m) => m.HotelsComponent),
    title: 'Discover Hotels — Stayora',
  },
  {
    path: 'hotels/:slug',
    loadComponent: () =>
      import('./pages/hotel-detail/hotel-detail.component').then((m) => m.HotelDetailComponent),
    title: 'Property Details — Stayora',
  },
  {
    path: 'booking/:roomId',
    loadComponent: () =>
      import('./pages/booking/booking.component').then((m) => m.BookingComponent),
    title: 'Complete Reservation — Stayora',
  },
  {
    path: 'booking-confirmation/:id',
    loadComponent: () =>
      import('./pages/booking-confirmation/booking-confirmation.component').then(
        (m) => m.BookingConfirmationComponent
      ),
    title: 'Booking Confirmation — Stayora',
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
    title: 'About Us — Stayora',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent),
    title: 'Contact Us — Stayora',
  },
  { path: '**', redirectTo: '' },
];

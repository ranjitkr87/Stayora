import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingRecord } from '../../models/stayora.models';
import { SeoService } from '../../services/seo.service';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-booking-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './booking-confirmation.component.scss',
  template: `
    <section *ngIf="loading" class="confirmation-sheet" aria-live="polite">
      <p>Loading reservation itinerary...</p>
    </section>

    <section *ngIf="error" class="confirmation-sheet" role="alert">
      <p>{{ error }}</p>
      <div class="no-print">
        <a routerLink="/hotels">Explore more stays</a>
      </div>
    </section>

    <section *ngIf="booking" class="confirmation-sheet" aria-labelledby="booking-ref-heading">
      <p>Reservation {{ booking.status | titlecase }}</p>
      <h1 id="booking-ref-heading">{{ booking.bookingReference }}</h1>
      <p>{{ booking.hotelName }} · {{ booking.roomName }}</p>
      <p>{{ booking.checkIn }} to {{ booking.checkOut }} ({{ booking.nights }} nights)</p>
      <p>Guest: {{ booking.guestName }} ({{ booking.guestEmail }})</p>
      <p class="tabular-nums">Total Payable: ₹{{ booking.totalPrice | number }}</p>
      <div class="no-print">
        <button type="button" (click)="printPage()">Print confirmation</button>
        <a routerLink="/hotels">Explore more stays</a>
      </div>
    </section>
  `,
})
export class BookingConfirmationComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(StayoraApiService);
  private readonly seo = inject(SeoService);

  booking: BookingRecord | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.seo.updatePageSeo({
      title: 'Booking Confirmation — Stayora',
      description: 'Your Stayora reservation itinerary and confirmation details.',
      path: `/booking-confirmation/${id}`,
      noindex: true,
    });

    this.api.getBookingConfirmation(id).subscribe({
      next: (b) => {
        this.booking = b;
        this.loading = false;
      },
      error: (err: Error) => {
        this.error = err.message || 'Unable to load booking confirmation.';
        this.loading = false;
      },
    });
  }

  printPage(): void {
    window.print();
  }
}

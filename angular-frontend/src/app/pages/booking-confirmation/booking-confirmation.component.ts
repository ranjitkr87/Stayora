import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingRecord } from '../../models/stayora.models';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-booking-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './booking-confirmation.component.scss',
  template: `
    <section *ngIf="booking" class="confirmation-sheet">
      <p>Reservation {{ booking.status | titlecase }}</p>
      <h1>{{ booking.bookingReference }}</h1>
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
  booking: BookingRecord | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.api.getBookingConfirmation(id).subscribe((b) => (this.booking = b));
  }

  printPage(): void {
    window.print();
  }
}

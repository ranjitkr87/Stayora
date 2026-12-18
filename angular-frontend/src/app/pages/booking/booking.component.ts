import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Hotel, RoomType } from '../../models/stayora.models';
import { StayoraApiService } from '../../services/stayora-api.service';

function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const checkIn = group.get('checkIn')?.value;
  const checkOut = group.get('checkOut')?.value;
  if (!checkIn || !checkOut) return null;
  return checkOut > checkIn ? null : { invalidDateRange: true };
}

@Component({
  selector: 'stayora-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrl: './booking.component.scss',
  template: `
    <div *ngIf="room" class="booking-shell">
      <h1>Reserve {{ room.name }}</h1>
      <p *ngIf="hotel">{{ hotel.name }} · {{ hotel.address }}</p>

      <form [formGroup]="bookingForm" (ngSubmit)="submitBooking()" novalidate>
        <label>Check-in <input type="date" formControlName="checkIn" /></label>
        <label>Check-out <input type="date" formControlName="checkOut" /></label>
        <label>Adults <input type="number" min="1" formControlName="adults" /></label>
        <label>Children <input type="number" min="0" formControlName="children" /></label>
        <label>Rooms <input type="number" min="1" formControlName="roomsCount" /></label>

        <label>Full Name <input formControlName="guestName" /></label>
        <label>Email <input type="email" formControlName="guestEmail" /></label>
        <label>Phone <input formControlName="guestPhone" /></label>
        <label>Special Requests <textarea formControlName="specialRequests"></textarea></label>

        <p *ngIf="errorMessage" class="error">{{ errorMessage }}</p>
        <button type="submit" [disabled]="submitting || bookingForm.invalid">
          {{ submitting ? 'Confirming reservation...' : 'Confirm Reservation' }}
        </button>
      </form>
    </div>
  `,
})
export class BookingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(StayoraApiService);

  room: RoomType | null = null;
  hotel: Hotel | null = null;
  submitting = false;
  errorMessage = '';

  bookingForm = this.fb.nonNullable.group(
    {
      checkIn: ['', Validators.required],
      checkOut: ['', Validators.required],
      adults: [2, [Validators.required, Validators.min(1)]],
      children: [0, [Validators.min(0)]],
      roomsCount: [1, [Validators.required, Validators.min(1)]],
      guestName: ['', [Validators.required, Validators.minLength(2)]],
      guestEmail: ['', [Validators.required, Validators.email]],
      guestPhone: ['', [Validators.required, Validators.minLength(7)]],
      specialRequests: [''],
    },
    { validators: dateRangeValidator }
  );

  ngOnInit(): void {
    const roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.api.getRoomById(roomId).subscribe((res) => {
      this.room = res;
      this.hotel = res.hotel;
    });
  }

  submitBooking(): void {
    if (!this.room || this.bookingForm.invalid) return;
    const v = this.bookingForm.getRawValue();
    if (v.adults + v.children > this.room.maxOccupancy * v.roomsCount) {
      this.errorMessage = `Maximum occupancy is ${this.room.maxOccupancy * v.roomsCount} guests.`;
      return;
    }
    this.submitting = true;
    this.errorMessage = '';
    this.api.createBooking({ roomId: this.room.id, ...v }).subscribe({
      next: (record) => {
        this.submitting = false;
        this.router.navigate(['/booking-confirmation', record.bookingReference]);
      },
      error: (err: Error) => {
        this.submitting = false;
        this.errorMessage = err.message;
      },
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Hotel, RoomType } from '../../models/stayora.models';
import { SeoService } from '../../services/seo.service';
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
    <div class="booking-shell">
      <p *ngIf="loading" class="status-msg" aria-live="polite">Loading reservation details...</p>

      <ng-container *ngIf="room">
        <h1>Reserve {{ room.name }}</h1>
        <p *ngIf="hotel">{{ hotel.name }} · {{ hotel.address }}</p>

        <form [formGroup]="bookingForm" (ngSubmit)="submitBooking()" novalidate>
          <label>
            Check-in *
            <input
              type="date"
              formControlName="checkIn"
              [attr.aria-invalid]="isInvalid('checkIn')"
              aria-describedby="checkin-err"
            />
            <span id="checkin-err" class="field-error" *ngIf="isInvalid('checkIn')">
              Please choose a check-in date.
            </span>
          </label>
          <label>
            Check-out *
            <input
              type="date"
              formControlName="checkOut"
              [attr.aria-invalid]="isInvalid('checkOut') || hasDateRangeError()"
              aria-describedby="checkout-err"
            />
            <span id="checkout-err" class="field-error" *ngIf="isInvalid('checkOut') || hasDateRangeError()">
              {{ hasDateRangeError() ? 'Check-out must be after check-in.' : 'Please choose a check-out date.' }}
            </span>
          </label>
          <label>
            Adults *
            <input
              type="number"
              min="1"
              formControlName="adults"
              [attr.aria-invalid]="isInvalid('adults')"
            />
          </label>
          <label>
            Children
            <input type="number" min="0" formControlName="children" />
          </label>
          <label>
            Rooms *
            <input
              type="number"
              min="1"
              formControlName="roomsCount"
              [attr.aria-invalid]="isInvalid('roomsCount')"
            />
          </label>

          <label>
            Full Name *
            <input
              formControlName="guestName"
              autocomplete="name"
              [attr.aria-invalid]="isInvalid('guestName')"
              aria-describedby="name-err"
            />
            <span id="name-err" class="field-error" *ngIf="isInvalid('guestName')">
              Enter the primary guest's full name (at least 2 characters).
            </span>
          </label>
          <label>
            Email *
            <input
              type="email"
              formControlName="guestEmail"
              autocomplete="email"
              [attr.aria-invalid]="isInvalid('guestEmail')"
              aria-describedby="email-err"
            />
            <span id="email-err" class="field-error" *ngIf="isInvalid('guestEmail')">
              Enter a valid email address for your itinerary.
            </span>
          </label>
          <label>
            Phone *
            <input
              type="tel"
              formControlName="guestPhone"
              autocomplete="tel"
              [attr.aria-invalid]="isInvalid('guestPhone')"
              aria-describedby="phone-err"
            />
            <span id="phone-err" class="field-error" *ngIf="isInvalid('guestPhone')">
              Enter a valid contact phone number (at least 7 digits).
            </span>
          </label>
          <label>
            Special Requests
            <textarea formControlName="specialRequests"></textarea>
          </label>

          <p *ngIf="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
          <button type="submit" [disabled]="submitting" [attr.aria-busy]="submitting">
            {{ submitting ? 'Confirming reservation...' : 'Confirm Reservation' }}
          </button>
        </form>
      </ng-container>
    </div>
  `,
})
export class BookingComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(StayoraApiService);
  private readonly seo = inject(SeoService);

  room: RoomType | null = null;
  hotel: Hotel | null = null;
  loading = true;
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
    this.seo.updatePageSeo({
      title: 'Complete Reservation — Stayora',
      description: 'Complete your direct room reservation on Stayora.',
      path: this.router.url,
      noindex: true,
    });

    const roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.api.getRoomById(roomId).subscribe({
      next: (res) => {
        this.room = res;
        this.hotel = res.hotel;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      },
    });
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.bookingForm.get(controlName);
    return Boolean(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  hasDateRangeError(): boolean {
    const checkOutCtrl = this.bookingForm.get('checkOut');
    return Boolean(
      this.bookingForm.hasError('invalidDateRange') &&
        checkOutCtrl &&
        (checkOutCtrl.dirty || checkOutCtrl.touched)
    );
  }

  submitBooking(): void {
    if (!this.room) return;
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      this.errorMessage = 'Please review the highlighted reservation details before confirming.';
      return;
    }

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

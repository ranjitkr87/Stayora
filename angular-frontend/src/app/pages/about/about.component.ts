import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-about',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="about-page">
      <h1>About Stayora</h1>
      <p>Stayora curates independent heritage houses, estate retreats, and coastal villas built with care for place and architecture.</p>

      <form [formGroup]="contactForm" (ngSubmit)="submitInquiry()" novalidate>
        <h2>Write to our concierge</h2>
        <label>Name <input formControlName="name" /></label>
        <label>Email <input type="email" formControlName="email" /></label>
        <label>Phone <input formControlName="phone" /></label>
        <label>Message <textarea formControlName="message"></textarea></label>
        <p *ngIf="submitted">Your inquiry has been received by our concierge team.</p>
        <p *ngIf="errorMessage" class="error">{{ errorMessage }}</p>
        <button type="submit" [disabled]="contactForm.invalid || submitting">Send Message</button>
      </form>
    </section>
  `,
})
export class AboutComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(StayoraApiService);

  submitted = false;
  submitting = false;
  errorMessage = '';

  contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  submitInquiry(): void {
    if (this.contactForm.invalid) return;
    this.submitting = true;
    this.api.submitContactInquiry(this.contactForm.getRawValue()).subscribe({
      next: () => {
        this.submitting = false;
        this.submitted = true;
        this.contactForm.reset();
      },
      error: (err: Error) => {
        this.submitting = false;
        this.errorMessage = err.message;
      },
    });
  }
}

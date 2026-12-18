import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrl: './contact.component.scss',
  template: `
    <section class="contact-page">
      <div class="contact-grid">
        <div class="contact-info">
          <p class="eyebrow">Concierge &amp; Inquiries</p>
          <h1>Speak with our travel desk</h1>
          <p class="lead">
            Whether planning a multi-stop route between Munnar, Alleppey, and Wayanad or arranging a private family buyout, our desk responds within one business day.
          </p>

          <dl class="details">
            <div>
              <dt>Email</dt>
              <dd>concierge&#64;stayora.example.com</dd>
            </div>
            <div>
              <dt>Telephone</dt>
              <dd class="tabular-nums">+91 80 4128 9200</dd>
            </div>
            <div>
              <dt>Office</dt>
              <dd>18 Indiranagar 100 Feet Road, Bengaluru 560038</dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>Daily, 08:00 – 21:00 IST</dd>
            </div>
          </dl>
        </div>

        <form class="contact-form" [formGroup]="contactForm" (ngSubmit)="submitInquiry()" novalidate>
          <h2>Send us a note</h2>
          <label>
            Full Name *
            <input formControlName="name" placeholder="Ananya Menon" />
          </label>
          <label>
            Email *
            <input type="email" formControlName="email" placeholder="you@example.com" />
          </label>
          <label>
            Phone
            <input formControlName="phone" placeholder="+91 98..." />
          </label>
          <label>
            Topic
            <select formControlName="subject">
              <option value="Booking & Itinerary Assistance">Booking &amp; Itinerary Assistance</option>
              <option value="Group or Estate Buyout">Group or Estate Buyout</option>
              <option value="Property Partnership">Property Partnership</option>
              <option value="Press & Editorial">Press &amp; Editorial</option>
            </select>
          </label>
          <label class="full-span">
            Message *
            <textarea
              formControlName="message"
              placeholder="Tell us about your travel dates, preferred region, or question..."
            ></textarea>
          </label>

          <p *ngIf="submitted" class="success">
            Your inquiry has been received by our concierge team. We will reply within one business day.
          </p>
          <p *ngIf="errorMessage" class="error">{{ errorMessage }}</p>

          <button type="submit" [disabled]="contactForm.invalid || submitting">
            {{ submitting ? 'Sending...' : 'Send Message' }}
          </button>
        </form>
      </div>
    </section>
  `,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(StayoraApiService);

  submitted = false;
  submitting = false;
  errorMessage = '';

  contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    subject: ['Booking & Itinerary Assistance'],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  submitInquiry(): void {
    if (this.contactForm.invalid) return;
    this.submitting = true;
    this.submitted = false;
    this.errorMessage = '';
    this.api.submitContactInquiry(this.contactForm.getRawValue()).subscribe({
      next: () => {
        this.submitting = false;
        this.submitted = true;
        this.contactForm.reset({ subject: 'Booking & Itinerary Assistance' });
      },
      error: (err: Error) => {
        this.submitting = false;
        this.errorMessage = err.message;
      },
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SeoService } from '../../services/seo.service';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrl: './contact.component.scss',
  template: `
    <section class="contact-page" aria-labelledby="contact-heading">
      <div class="contact-grid">
        <div class="contact-info">
          <p class="eyebrow">Concierge &amp; Inquiries</p>
          <h1 id="contact-heading">Speak with our travel desk</h1>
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
            <input
              formControlName="name"
              autocomplete="name"
              placeholder="Ananya Menon"
              [attr.aria-invalid]="isInvalid('name')"
              aria-describedby="contact-name-err"
            />
            <span id="contact-name-err" class="field-error" *ngIf="isInvalid('name')">
              Please enter your name (at least 2 characters).
            </span>
          </label>
          <label>
            Email *
            <input
              type="email"
              formControlName="email"
              autocomplete="email"
              placeholder="you@example.com"
              [attr.aria-invalid]="isInvalid('email')"
              aria-describedby="contact-email-err"
            />
            <span id="contact-email-err" class="field-error" *ngIf="isInvalid('email')">
              Please enter a valid email address.
            </span>
          </label>
          <label>
            Phone
            <input
              type="tel"
              formControlName="phone"
              autocomplete="tel"
              placeholder="+91 98..."
            />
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
              [attr.aria-invalid]="isInvalid('message')"
              aria-describedby="contact-msg-err"
            ></textarea>
            <span id="contact-msg-err" class="field-error" *ngIf="isInvalid('message')">
              Please include at least 10 characters so our concierge can assist you.
            </span>
          </label>

          <p *ngIf="submitted" class="success" role="status" aria-live="polite">
            Your inquiry has been received by our concierge team. We will reply within one business day.
          </p>
          <p *ngIf="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

          <button type="submit" [disabled]="submitting" [attr.aria-busy]="submitting">
            {{ submitting ? 'Sending...' : 'Send Message' }}
          </button>
        </form>
      </div>
    </section>
  `,
})
export class ContactComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(StayoraApiService);
  private readonly seo = inject(SeoService);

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

  ngOnInit(): void {
    this.seo.updatePageSeo({
      title: 'Contact Us — Stayora',
      description:
        'Reach Stayora concierge for itinerary planning, private estate buyouts, property partnerships, or booking assistance.',
      path: '/contact',
      structuredData: [
        {
          '@type': 'ContactPage',
          name: 'Contact Stayora Concierge',
          url: '/contact',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
            { '@type': 'ListItem', position: 2, name: 'Contact Us', item: '/contact' },
          ],
        },
      ],
    });
  }

  isInvalid(controlName: string): boolean {
    const ctrl = this.contactForm.get(controlName);
    return Boolean(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  submitInquiry(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      this.errorMessage = 'Please complete the highlighted fields before sending your inquiry.';
      return;
    }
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

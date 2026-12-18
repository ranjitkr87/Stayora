import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Hotel } from '../../models/stayora.models';
import { SeoService } from '../../services/seo.service';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-hotels',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styleUrl: './hotels.component.scss',
  template: `
    <div class="discovery-layout">
      <header class="discovery-header">
        <p class="eyebrow">Curated Portfolio</p>
        <h1>Discover Stays</h1>
      </header>

      <aside class="filters" aria-label="Filter curated stays">
        <form [formGroup]="filterForm" (ngSubmit)="loadHotels()">
          <h2>Refine Stays</h2>
          <label>
            Destination
            <input formControlName="destination" placeholder="Munnar, Alleppey, Wayanad..." />
          </label>
          <label>
            Check-in
            <input type="date" formControlName="checkIn" />
          </label>
          <label>
            Check-out
            <input type="date" formControlName="checkOut" />
          </label>
          <label>
            Max Price (₹)
            <input type="number" min="0" formControlName="maxPrice" />
          </label>
          <label>
            Category
            <select formControlName="category">
              <option value="">All Categories</option>
              <option value="Heritage House">Heritage House</option>
              <option value="Hillside Retreat">Hillside Retreat</option>
              <option value="Forest Sanctuary">Forest Sanctuary</option>
              <option value="Coastal Villa">Coastal Villa</option>
              <option value="Palace Haveli">Palace Haveli</option>
              <option value="Boutique Hotel">Boutique Hotel</option>
            </select>
          </label>
          <label>
            Minimum Rating
            <select formControlName="minRating">
              <option [ngValue]="0">Any Rating</option>
              <option [ngValue]="4">4.0+ Stars</option>
              <option [ngValue]="4.5">4.5+ Stars</option>
            </select>
          </label>
          <label>
            Sort by
            <select formControlName="sort">
              <option value="recommended">Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Guest Rating</option>
            </select>
          </label>
          <button type="submit">Apply Filters</button>
        </form>
      </aside>

      <section class="results" aria-label="Matching stays" aria-live="polite">
        <p *ngIf="loading">Loading curated properties...</p>
        <p *ngIf="error" class="error" role="alert">{{ error }}</p>
        <p *ngIf="!loading && !error && hotels.length === 0">No properties match your selected filters.</p>
        <article *ngFor="let hotel of hotels" class="hotel-row">
          <img
            [src]="api.resolveMediaUrl(hotel.mainImage)"
            [alt]="hotel.name + (hotel.destinationName ? ' in ' + hotel.destinationName : '')"
            loading="lazy"
            decoding="async"
          />
          <div>
            <p>{{ hotel.destinationName }} · {{ hotel.category }}</p>
            <h2>{{ hotel.name }}</h2>
            <p>{{ hotel.description }}</p>
            <p class="tabular-nums">From ₹{{ hotel.startingPrice | number }} / night</p>
            <a
              [routerLink]="['/hotels', hotel.slug]"
              [attr.aria-label]="'View details for ' + hotel.name"
            >View details</a>
          </div>
        </article>
      </section>
    </div>
  `,
})
export class HotelsComponent implements OnInit {
  readonly api = inject(StayoraApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  hotels: Hotel[] = [];
  loading = false;
  error = '';
  private queryGuests = 0;
  private queryRooms = 0;

  filterForm = this.fb.nonNullable.group({
    destination: [''],
    checkIn: [''],
    checkOut: [''],
    maxPrice: [50000],
    category: [''],
    minRating: [0],
    sort: ['recommended'],
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const adults = Number(params['adults'] || 0);
      const children = Number(params['children'] || 0);
      this.queryGuests = adults + children;
      this.queryRooms = Number(params['rooms'] || 0);

      this.filterForm.patchValue({
        destination: params['destination'] || '',
        checkIn: params['checkIn'] || '',
        checkOut: params['checkOut'] || '',
      });
      this.loadHotels();
    });
  }

  loadHotels(): void {
    this.loading = true;
    this.error = '';
    const v = this.filterForm.getRawValue();
    this.api
      .searchHotels({
        ...v,
        guests: this.queryGuests > 0 ? this.queryGuests : undefined,
        rooms: this.queryRooms > 0 ? this.queryRooms : undefined,
      })
      .subscribe({
        next: (res) => {
          this.hotels = res.data;
          this.loading = false;
          this.updateSeo(v.destination);
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
          this.updateSeo(v.destination);
        },
      });
  }

  private updateSeo(destination: string): void {
    const label = destination ? `Stays in ${destination}` : 'Discover Curated Stays';
    this.seo.updatePageSeo({
      title: `${label} — Stayora`,
      description:
        'Browse and filter independent heritage houses, misty hill retreats, backwater resorts, and forest sanctuaries on Stayora.',
      path: '/hotels',
      structuredData: [
        {
          '@type': 'CollectionPage',
          name: `${label} — Stayora`,
          url: '/hotels',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
            { '@type': 'ListItem', position: 2, name: 'Discover Stays', item: '/hotels' },
          ],
        },
      ],
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Hotel } from '../../models/stayora.models';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-hotels',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styleUrl: './hotels.component.scss',
  template: `
    <div class="discovery-layout">
      <aside class="filters" [formGroup]="filterForm">
        <h2>Refine Stays</h2>
        <label>Destination <input formControlName="destination" /></label>
        <label>Check-in <input type="date" formControlName="checkIn" /></label>
        <label>Check-out <input type="date" formControlName="checkOut" /></label>
        <label>Max Price (₹) <input type="number" formControlName="maxPrice" /></label>
        <label>Category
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
        <label>Minimum Rating
          <select formControlName="minRating">
            <option [ngValue]="0">Any Rating</option>
            <option [ngValue]="4">4.0+ Stars</option>
            <option [ngValue]="4.5">4.5+ Stars</option>
          </select>
        </label>
        <label>Sort by
          <select formControlName="sort">
            <option value="recommended">Recommended</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Guest Rating</option>
          </select>
        </label>
        <button type="button" (click)="loadHotels()">Apply Filters</button>
      </aside>

      <section class="results">
        <p *ngIf="loading">Loading curated properties...</p>
        <p *ngIf="error" class="error">{{ error }}</p>
        <p *ngIf="!loading && hotels.length === 0">No properties match your selected filters.</p>
        <article *ngFor="let hotel of hotels" class="hotel-row">
          <img [src]="api.resolveMediaUrl(hotel.mainImage)" [alt]="hotel.name" />
          <div>
            <p>{{ hotel.destinationName }} · {{ hotel.category }}</p>
            <h3>{{ hotel.name }}</h3>
            <p>{{ hotel.description }}</p>
            <p class="tabular-nums">From ₹{{ hotel.startingPrice | number }} / night</p>
            <a [routerLink]="['/hotels', hotel.slug]">View details</a>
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
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
        },
      });
  }
}

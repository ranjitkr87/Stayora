import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Destination, Hotel } from '../../models/stayora.models';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styleUrl: './home.component.scss',
  template: `
    <section class="hero">
      <div class="hero-copy">
        <h1>Find a stay worth travelling for.</h1>
        <p>Architect-restored heritage houses, misty ridge estates, and coastal villas chosen for proportion, stillness, and sense of place.</p>
      </div>
      <form class="search-panel" [formGroup]="searchForm" (ngSubmit)="onSearch()">
        <input formControlName="destination" placeholder="Destination (Kochi, Munnar, Goa...)" aria-label="Destination" />
        <input type="date" formControlName="checkIn" aria-label="Check-in date" />
        <input type="date" formControlName="checkOut" aria-label="Check-out date" />
        <input type="number" min="1" formControlName="adults" aria-label="Adults" />
        <input type="number" min="0" formControlName="children" aria-label="Children" />
        <input type="number" min="1" formControlName="rooms" aria-label="Rooms" />
        <button type="submit">Search stays</button>
      </form>
    </section>

    <section class="section" *ngIf="destinations.length">
      <h2>Featured Destinations</h2>
      <div class="grid">
        <a *ngFor="let dest of destinations" [routerLink]="['/hotels']" [queryParams]="{ destination: dest.slug }" class="card">
          <img [src]="api.resolveMediaUrl(dest.coverImage)" [alt]="dest.name" />
          <h3>{{ dest.name }}</h3>
          <p>{{ dest.tagline }}</p>
        </a>
      </div>
    </section>

    <section class="section" *ngIf="featuredHotels.length">
      <h2>Featured Stays</h2>
      <div class="grid">
        <article *ngFor="let hotel of featuredHotels" class="card">
          <img [src]="api.resolveMediaUrl(hotel.mainImage)" [alt]="hotel.name" />
          <p class="meta">{{ hotel.destinationName }} · {{ hotel.category }}</p>
          <h3>{{ hotel.name }}</h3>
          <p class="price tabular-nums">From ₹{{ hotel.startingPrice | number }} / night</p>
          <p *ngIf="hotel.averageRating !== null" class="rating">{{ hotel.averageRating }} / 5 ({{ hotel.reviewCount }} reviews)</p>
          <a [routerLink]="['/hotels', hotel.slug]">View property</a>
        </article>
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  readonly api = inject(StayoraApiService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  destinations: Destination[] = [];
  featuredHotels: Hotel[] = [];

  searchForm = this.fb.nonNullable.group({
    destination: [''],
    checkIn: [''],
    checkOut: [''],
    adults: [2],
    children: [0],
    rooms: [1],
  });

  ngOnInit(): void {
    this.api.getDestinations(true).subscribe((d) => (this.destinations = d));
    this.api.searchHotels({ pageSize: 6 }).subscribe((res) => {
      this.featuredHotels = res.data.filter((h) => h.featured);
    });
  }

  onSearch(): void {
    const v = this.searchForm.getRawValue();
    this.router.navigate(['/hotels'], {
      queryParams: {
        destination: v.destination || undefined,
        checkIn: v.checkIn || undefined,
        checkOut: v.checkOut || undefined,
        adults: v.adults,
        children: v.children,
        rooms: v.rooms,
      },
    });
  }
}

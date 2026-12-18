import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Destination, Hotel } from '../../models/stayora.models';
import { SeoService } from '../../services/seo.service';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styleUrl: './home.component.scss',
  template: `
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <h1 id="hero-heading">Find a stay worth travelling for.</h1>
        <p>Architect-restored heritage houses, misty ridge estates, and coastal villas chosen for proportion, stillness, and sense of place.</p>
      </div>
      <form
        class="search-panel"
        role="search"
        aria-label="Search curated stays"
        [formGroup]="searchForm"
        (ngSubmit)="onSearch()"
      >
        <div class="search-field search-field--wide">
          <label for="home-dest">Destination</label>
          <input
            id="home-dest"
            formControlName="destination"
            placeholder="Munnar, Alleppey, Wayanad..."
          />
        </div>
        <div class="search-field">
          <label for="home-checkin">Check-in</label>
          <input id="home-checkin" type="date" formControlName="checkIn" />
        </div>
        <div class="search-field">
          <label for="home-checkout">Check-out</label>
          <input id="home-checkout" type="date" formControlName="checkOut" />
        </div>
        <div class="search-field search-field--compact">
          <label for="home-adults">Adults</label>
          <input id="home-adults" type="number" min="1" formControlName="adults" />
        </div>
        <div class="search-field search-field--compact">
          <label for="home-children">Children</label>
          <input id="home-children" type="number" min="0" formControlName="children" />
        </div>
        <div class="search-field search-field--compact">
          <label for="home-rooms">Rooms</label>
          <input id="home-rooms" type="number" min="1" formControlName="rooms" />
        </div>
        <button type="submit">Search stays</button>
      </form>
    </section>

    <section class="section" *ngIf="destinations.length" aria-labelledby="destinations-heading">
      <h2 id="destinations-heading">Featured Destinations</h2>
      <div class="grid">
        <a
          *ngFor="let dest of destinations"
          [routerLink]="['/hotels']"
          [queryParams]="{ destination: dest.slug }"
          class="card"
        >
          <img
            [src]="api.resolveMediaUrl(dest.coverImage)"
            [alt]="dest.name + (dest.region ? ' — ' + dest.region : '')"
            loading="lazy"
            decoding="async"
          />
          <h3>{{ dest.name }}</h3>
          <p>{{ dest.tagline }}</p>
        </a>
      </div>
    </section>

    <section class="section" *ngIf="featuredHotels.length" aria-labelledby="stays-heading">
      <h2 id="stays-heading">Featured Stays</h2>
      <div class="grid">
        <article *ngFor="let hotel of featuredHotels" class="card">
          <img
            [src]="api.resolveMediaUrl(hotel.mainImage)"
            [alt]="hotel.name + (hotel.destinationName ? ' in ' + hotel.destinationName : '')"
            loading="lazy"
            decoding="async"
          />
          <p class="meta">{{ hotel.destinationName }} · {{ hotel.category }}</p>
          <h3>{{ hotel.name }}</h3>
          <p class="price tabular-nums">From ₹{{ hotel.startingPrice | number }} / night</p>
          <p *ngIf="hotel.averageRating !== null" class="rating">{{ hotel.averageRating }} / 5 ({{ hotel.reviewCount }} reviews)</p>
          <a
            [routerLink]="['/hotels', hotel.slug]"
            [attr.aria-label]="'View property details for ' + hotel.name"
          >View property</a>
        </article>
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  readonly api = inject(StayoraApiService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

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
    this.updateSeo();
    this.api.getDestinations(true).subscribe((d) => (this.destinations = d));
    this.api.searchHotels({ pageSize: 6 }).subscribe((res) => {
      this.featuredHotels = res.data.filter((h) => h.featured);
      this.updateSeo();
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

  private updateSeo(): void {
    this.seo.updatePageSeo({
      title: 'Stayora — Find a stay worth travelling for',
      description:
        'Explore architect-restored heritage houses, misty hill retreats in Munnar, backwater resorts in Alleppey, and forest sanctuaries in Wayanad.',
      path: '/',
      image: '/og-image.jpg',
      structuredData: [
        {
          '@type': 'WebSite',
          name: 'Stayora',
          url: '/',
          potentialAction: {
            '@type': 'SearchAction',
            target: '/hotels?destination={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        },
        ...(this.featuredHotels.length
          ? [
              {
                '@type': 'ItemList',
                name: 'Featured Stays on Stayora',
                itemListElement: this.featuredHotels.map((hotel, index) => ({
                  '@type': 'ListItem',
                  position: index + 1,
                  name: hotel.name,
                  url: `/hotels/${hotel.slug}`,
                })),
              },
            ]
          : []),
      ],
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Hotel } from '../../models/stayora.models';
import { SeoService } from '../../services/seo.service';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-hotel-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './hotel-detail.component.scss',
  template: `
    <div class="hotel-profile">
      <nav aria-label="Breadcrumb" class="breadcrumb">
        <a routerLink="/hotels">All stays</a>
        <span aria-hidden="true">/</span>
        <span *ngIf="hotel">{{ hotel.name }}</span>
      </nav>

      <p *ngIf="loading" class="status-msg" aria-live="polite">Loading property details...</p>
      <p *ngIf="error" class="status-msg error" role="alert">{{ error }}</p>

      <ng-container *ngIf="hotel">
        <header>
          <p>{{ hotel.destinationName }} · {{ hotel.category }}</p>
          <h1>{{ hotel.name }}</h1>
          <p>{{ hotel.address }}</p>
        </header>
        <div class="hotel-media" *ngIf="hotel.mainImage">
          <img
            [src]="api.resolveMediaUrl(hotel.mainImage)"
            [alt]="hotel.name + (hotel.destinationName ? ' in ' + hotel.destinationName : '')"
            decoding="async"
          />
        </div>
        <p>{{ hotel.description }}</p>
        <section aria-labelledby="rooms-heading">
          <h2 id="rooms-heading">Room Categories</h2>
          <div *ngFor="let room of hotel.rooms" class="room-card">
            <h3>{{ room.name }}</h3>
            <p>{{ room.bedConfiguration }} · {{ room.roomSizeSqM }} m² · Max {{ room.maxOccupancy }} guests</p>
            <p class="tabular-nums">₹{{ room.basePrice | number }} / night · {{ room.availableRooms }} available</p>
            <a
              [routerLink]="['/booking', room.id]"
              [attr.aria-label]="'Reserve ' + room.name + ' at ' + hotel.name"
            >Reserve Room</a>
          </div>
        </section>
      </ng-container>
    </div>
  `,
})
export class HotelDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  readonly api = inject(StayoraApiService);

  hotel: Hotel | null = null;
  loading = true;
  error = '';

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') || '';
    this.api.getHotelBySlug(slug).subscribe({
      next: (h) => {
        this.hotel = h;
        this.loading = false;
        this.updateSeo(h);
      },
      error: (err: Error) => {
        this.error = err.message || 'Unable to load property details.';
        this.loading = false;
      },
    });
  }

  private updateSeo(hotel: Hotel): void {
    const imageUrl = this.api.resolveMediaUrl(hotel.mainImage) || '/og-image.jpg';
    const locationSuffix = hotel.destinationName ? ` in ${hotel.destinationName}` : '';

    this.seo.updatePageSeo({
      title: `${hotel.name}${locationSuffix} — Stayora`,
      description: hotel.editorialNote || hotel.description,
      path: `/hotels/${hotel.slug}`,
      image: imageUrl,
      imageAlt: `${hotel.name}${locationSuffix}`,
      structuredData: [
        {
          '@type': 'Hotel',
          name: hotel.name,
          description: hotel.description,
          image: imageUrl,
          address: {
            '@type': 'PostalAddress',
            streetAddress: hotel.address,
            addressLocality: hotel.destinationName,
            addressCountry: 'IN',
          },
          priceRange: hotel.startingPrice ? `₹${hotel.startingPrice}+` : undefined,
          ...(hotel.averageRating !== null && hotel.reviewCount > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: hotel.averageRating,
                  reviewCount: hotel.reviewCount,
                  bestRating: 5,
                },
              }
            : {}),
          ...(hotel.rooms?.length
            ? {
                makesOffer: hotel.rooms.map((room) => ({
                  '@type': 'Offer',
                  name: room.name,
                  price: room.basePrice,
                  priceCurrency: 'INR',
                })),
              }
            : {}),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
            { '@type': 'ListItem', position: 2, name: 'Discover Stays', item: '/hotels' },
            { '@type': 'ListItem', position: 3, name: hotel.name, item: `/hotels/${hotel.slug}` },
          ],
        },
      ],
    });
  }
}

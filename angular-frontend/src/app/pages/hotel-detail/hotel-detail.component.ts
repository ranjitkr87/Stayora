import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Hotel } from '../../models/stayora.models';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-hotel-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './hotel-detail.component.scss',
  template: `
    <div *ngIf="hotel" class="hotel-profile">
      <header>
        <p>{{ hotel.destinationName }} · {{ hotel.category }}</p>
        <h1>{{ hotel.name }}</h1>
        <p>{{ hotel.address }}</p>
      </header>
      <div class="hotel-media" *ngIf="hotel.mainImage">
        <img [src]="api.resolveMediaUrl(hotel.mainImage)" [alt]="hotel.name" />
      </div>
      <p>{{ hotel.description }}</p>
      <section>
        <h2>Room Categories</h2>
        <div *ngFor="let room of hotel.rooms" class="room-card">
          <h3>{{ room.name }}</h3>
          <p>{{ room.bedConfiguration }} · {{ room.roomSizeSqM }} m² · Max {{ room.maxOccupancy }} guests</p>
          <p class="tabular-nums">₹{{ room.basePrice | number }} / night · {{ room.availableRooms }} available</p>
          <a [routerLink]="['/booking', room.id]">Reserve Room</a>
        </div>
      </section>
    </div>
  `,
})
export class HotelDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly api = inject(StayoraApiService);
  hotel: Hotel | null = null;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug') || '';
    this.api.getHotelBySlug(slug).subscribe((h) => (this.hotel = h));
  }
}

import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './about.component.scss',
  template: `
    <div class="about-page">
      <section class="story-hero">
        <div class="story-copy">
          <p class="eyebrow">About Stayora</p>
          <h1>Hospitality measured by stillness, craft, and place</h1>
          <p class="lead">
            Stayora was conceived for travellers who choose destinations around architecture, landscape, and quiet rhythm rather than star ratings alone. From misty tea estates in Munnar to backwater sanctuaries in Alleppey and rainforest lodges in Wayanad, our collection highlights intimate properties where materials age gracefully and hospitality feels unscripted.
          </p>
          <p class="notice">
            Illustrative sample portfolio: hotel names, room rates, availability, and reviews are curated demonstration records distinct from verified commercial hotel listings.
          </p>
        </div>

        <div class="story-media">
          <img
            [src]="api.resolveMediaUrl('/uploads/hotel-kochi-heritage.jpg')"
            alt="Sunlit heritage courtyard arches and tranquil pool"
          />
        </div>
      </section>

      <section class="pillars-section">
        <p class="eyebrow">Our Curation</p>
        <h2>Three standards every property meets</h2>
        <div class="pillars-grid">
          <article class="pillar-card">
            <h3>Architectural Proportion</h3>
            <p>
              Every estate, villa, and heritage house is chosen for natural light, regional materials, and honest craftsmanship that belongs to its setting.
            </p>
          </article>
          <article class="pillar-card">
            <h3>Sense of Stillness</h3>
            <p>
              Intimate room counts and unhurried surroundings ensure mornings begin with birdsong, mist, or water rather than crowded lobbies.
            </p>
          </article>
          <article class="pillar-card">
            <h3>Direct Transparency</h3>
            <p>
              Clear room categories, transparent nightly tariffs, and direct reservations with dedicated concierge guidance before you arrive.
            </p>
          </article>
        </div>
      </section>

      <section class="about-cta">
        <div>
          <h2>Planning a route or private stay?</h2>
          <p>
            Explore our curated portfolio or write directly to our travel desk for tailored recommendations.
          </p>
        </div>
        <div class="cta-actions">
          <a routerLink="/hotels" class="btn-primary">Explore stays</a>
          <a routerLink="/contact" class="btn-secondary">Contact us</a>
        </div>
      </section>
    </div>
  `,
})
export class AboutComponent {
  readonly api = inject(StayoraApiService);
}

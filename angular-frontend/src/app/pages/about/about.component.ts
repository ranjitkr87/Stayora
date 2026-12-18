import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../services/seo.service';
import { StayoraApiService } from '../../services/stayora-api.service';

@Component({
  selector: 'stayora-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: './about.component.scss',
  template: `
    <div class="about-page">
      <section class="story-hero" aria-labelledby="about-heading">
        <div class="story-copy">
          <p class="eyebrow">About Stayora</p>
          <h1 id="about-heading">Hospitality measured by stillness, craft, and place</h1>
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
            decoding="async"
          />
        </div>
      </section>

      <section class="pillars-section" aria-labelledby="pillars-heading">
        <p class="eyebrow">Our Curation</p>
        <h2 id="pillars-heading">Three standards every property meets</h2>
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

      <section class="about-cta" aria-labelledby="about-cta-heading">
        <div>
          <h2 id="about-cta-heading">Planning a route or private stay?</h2>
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
export class AboutComponent implements OnInit {
  readonly api = inject(StayoraApiService);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePageSeo({
      title: 'About Us — Stayora',
      description:
        'Learn how Stayora curates independent heritage houses, misty highland estates, and coastal villas for architectural proportion and stillness.',
      path: '/about',
      image: '/uploads/hotel-kochi-heritage.jpg',
      imageAlt: 'Sunlit heritage courtyard arches and tranquil pool',
      structuredData: [
        {
          '@type': 'AboutPage',
          name: 'About Stayora',
          url: '/about',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
            { '@type': 'ListItem', position: 2, name: 'About Us', item: '/about' },
          ],
        },
      ],
    });
  }
}

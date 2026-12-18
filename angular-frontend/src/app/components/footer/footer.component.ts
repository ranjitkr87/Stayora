import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'stayora-footer',
  standalone: true,
  imports: [RouterLink],
  styleUrl: './footer.component.scss',
  template: `
    <footer class="stayora-footer no-print">
      <div class="footer-container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a routerLink="/" class="footer-logo">Stayora</a>
            <p class="footer-summary">
              Independent heritage houses, misty highland estates, and coastal villas curated for architectural clarity and restorative travel.
            </p>
            <p class="footer-note">
              Illustrative sample portfolio: hotel names, room rates, availability, and reviews are curated demonstration records.
            </p>
          </div>

          <div class="footer-col">
            <h3>Explore</h3>
            <ul>
              <li><a routerLink="/hotels">Discover stays</a></li>
              <li><a routerLink="/hotels" [queryParams]="{ destination: 'munnar' }">Munnar retreats</a></li>
              <li><a routerLink="/hotels" [queryParams]="{ destination: 'alleppey' }">Alleppey backwaters</a></li>
              <li><a routerLink="/hotels" [queryParams]="{ destination: 'wayanad' }">Wayanad sanctuaries</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h3>Company</h3>
            <ul>
              <li><a routerLink="/about">About Stayora</a></li>
              <li><a routerLink="/contact">Contact concierge</a></li>
              <li><a routerLink="/hotels" [queryParams]="{ offersOnly: 'true' }">Direct offers</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h3>Concierge Desk</h3>
            <div class="concierge-info">
              <p>concierge&#64;stayora.example.com</p>
              <p class="tabular-nums">+91 80 4128 9200</p>
              <p>18 Indiranagar 100 Feet Road, Bengaluru</p>
              <p class="hours">Daily, 08:00 – 21:00 IST</p>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; {{ currentYear }} Stayora Hospitality Curation. All rights reserved.</p>
          <div class="regions">
            <span>Munnar</span>
            <span>Alleppey</span>
            <span>Wayanad</span>
            <span>Kochi</span>
            <span>Goa</span>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly currentYear = new Date().getFullYear();
}

import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'stayora-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="stayora-header no-print">
      <a routerLink="/" class="brand">Stayora</a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a routerLink="/hotels">Discover</a>
        <a routerLink="/hotels" [queryParams]="{ view: 'destinations' }">Destinations</a>
        <a routerLink="/hotels" [queryParams]="{ offersOnly: 'true' }">Offers</a>
        <a routerLink="/about">About</a>
      </nav>
      <a routerLink="/hotels" class="cta">Explore stays</a>
    </header>
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    .stayora-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
      padding: 1.25rem 2.5rem;
      border-bottom: 1px solid rgba(37, 41, 35, 0.1);
      background: #F7F5F0;
    }
    .brand {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.6rem;
      font-weight: 600;
      color: #252923;
      text-decoration: none;
    }
    .nav-links {
      display: flex;
      gap: 1.75rem;
      a { color: #252923; text-decoration: none; font-size: 0.9rem; }
    }
    .cta {
      background: #252923;
      color: #FFFFFF;
      padding: 0.6rem 1.2rem;
      text-decoration: none;
      font-size: 0.85rem;
    }
  `],
})
export class AppComponent {}

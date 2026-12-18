import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'stayora-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, FooterComponent],
  template: `
    <div class="app-shell">
      <header class="stayora-header no-print">
        <a routerLink="/" class="brand">Stayora</a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a routerLink="/hotels">Discover</a>
          <a routerLink="/hotels" [queryParams]="{ view: 'destinations' }">Destinations</a>
          <a routerLink="/hotels" [queryParams]="{ offersOnly: 'true' }">Offers</a>
          <a routerLink="/about">About</a>
          <a routerLink="/contact">Contact</a>
        </nav>
        <a routerLink="/hotels" class="cta">Explore stays</a>
      </header>
      <main class="app-main">
        <router-outlet />
      </main>
      <stayora-footer />
    </div>
  `,
  styles: [`
    .app-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .app-main {
      flex: 1;
    }
    .stayora-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem 2rem;
      padding: 1.25rem 2.5rem;
      border-bottom: 1px solid rgba(37, 41, 35, 0.1);
      background: #F7F5F0;
    }
    .brand {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.65rem;
      font-weight: 600;
      color: #252923;
      text-decoration: none;
      letter-spacing: -0.01em;
    }
    .nav-links {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem 1.75rem;
      a {
        color: #252923;
        text-decoration: none;
        font-size: 0.9rem;
        transition: color 0.2s ease;
        &:hover { color: #B77B5C; }
      }
    }
    .cta {
      background: #252923;
      color: #FFFFFF;
      padding: 0.65rem 1.25rem;
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 500;
      white-space: nowrap;
      transition: background-color 0.2s ease;
      &:hover { background: #B77B5C; }
    }
    @media (max-width: 720px) {
      .stayora-header {
        padding: 1rem 1.25rem;
      }
      .nav-links {
        order: 3;
        width: 100%;
        padding-top: 0.75rem;
        border-top: 1px solid rgba(37, 41, 35, 0.08);
      }
    }
  `],
})
export class AppComponent {}

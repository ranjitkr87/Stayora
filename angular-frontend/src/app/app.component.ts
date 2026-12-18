import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'stayora-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FooterComponent],
  template: `
    <div class="app-shell">
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <header class="stayora-header no-print">
        <a routerLink="/" class="brand" aria-label="Stayora home">Stayora</a>
        <nav class="nav-links" aria-label="Primary navigation">
          <a routerLink="/hotels" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">Discover</a>
          <a routerLink="/hotels" [queryParams]="{ view: 'destinations' }" routerLinkActive="is-active" ariaCurrentWhenActive="page">Destinations</a>
          <a routerLink="/hotels" [queryParams]="{ offersOnly: 'true' }" routerLinkActive="is-active" ariaCurrentWhenActive="page">Offers</a>
          <a routerLink="/about" routerLinkActive="is-active" ariaCurrentWhenActive="page">About</a>
          <a routerLink="/contact" routerLinkActive="is-active" ariaCurrentWhenActive="page">Contact</a>
        </nav>
        <a routerLink="/hotels" class="cta">Explore stays</a>
      </header>
      <main id="main-content" class="app-main" tabindex="-1">
        <router-outlet />
      </main>
      <stayora-footer />
    </div>
  `,
  styles: [`
    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      z-index: 1000;
      background: #252923;
      color: #F7F5F0;
      padding: 0.75rem 1.25rem;
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
      &:focus {
        left: 1rem;
        top: 1rem;
      }
    }
    .app-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .app-main {
      flex: 1;
      outline: none;
    }
    .stayora-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem 2rem;
      padding: 1.15rem 2.5rem;
      border-bottom: 1px solid rgba(37, 41, 35, 0.14);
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
      gap: 0.5rem 1.5rem;
      a {
        color: #252923;
        text-decoration: none;
        font-size: 0.925rem;
        padding: 0.45rem 0.25rem;
        border-bottom: 2px solid transparent;
        transition: color 0.2s ease, border-color 0.2s ease;
        &:hover { color: #8F4F32; }
        &.is-active {
          color: #8F4F32;
          border-bottom-color: #8F4F32;
          font-weight: 500;
        }
      }
    }
    .cta {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      background: #252923;
      color: #FFFFFF;
      padding: 0.65rem 1.25rem;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      white-space: nowrap;
      transition: background-color 0.2s ease;
      &:hover { background: #8F4F32; }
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

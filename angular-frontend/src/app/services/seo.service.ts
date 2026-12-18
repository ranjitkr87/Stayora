import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  updatePageSeo(config: SeoConfig): void {
    const origin = this.document.location?.origin || '';
    const path = config.path ?? this.document.location?.pathname ?? '/';
    const canonicalUrl = `${origin}${path.startsWith('/') ? path : `/${path}`}`;
    const imageUrl = this.toAbsoluteUrl(config.image || '/og-image.jpg', origin);
    const robots = config.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large';

    this.title.setTitle(config.title);
    this.meta.updateTag({ name: 'description', content: config.description });
    this.meta.updateTag({ name: 'robots', content: robots });

    this.meta.updateTag({ property: 'og:type', content: config.type || 'website' });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: imageUrl });
    this.meta.updateTag({
      property: 'og:image:alt',
      content: config.imageAlt || config.title,
    });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: imageUrl });

    this.updateCanonicalLink(canonicalUrl);
    this.updateJsonLd(config.structuredData, canonicalUrl, origin);
  }

  private toAbsoluteUrl(url: string, origin: string): string {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
  }

  private updateCanonicalLink(href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private updateJsonLd(
    structuredData: Record<string, unknown> | Record<string, unknown>[] | undefined,
    canonicalUrl: string,
    origin: string
  ): void {
    const existing = this.document.getElementById('stayora-jsonld');
    if (existing) {
      existing.remove();
    }

    const baseOrganization = {
      '@type': 'Organization',
      name: 'Stayora',
      url: origin || canonicalUrl,
      logo: `${origin}/icon-512.png`,
      email: 'concierge@stayora.example.com',
      telephone: '+91-80-4128-9200',
    };

    const extraItems = Array.isArray(structuredData)
      ? structuredData
      : structuredData
        ? [structuredData]
        : [];

    const payload = {
      '@context': 'https://schema.org',
      '@graph': [baseOrganization, ...extraItems],
    };

    const script = this.document.createElement('script');
    script.id = 'stayora-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(payload);
    this.document.head.appendChild(script);
  }
}

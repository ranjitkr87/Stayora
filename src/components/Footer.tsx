import { useState } from 'react';
import { stayoraApi } from '../services/stayoraApi';
import type { SiteSettings } from '../types/stayora';

interface FooterProps {
  siteSettings: SiteSettings | null;
  onNavigate: (path: string) => void;
  onOpenListProperty: () => void;
}

export function Footer({ siteSettings, onNavigate, onOpenListProperty }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    setFeedback('');
    try {
      await stayoraApi.subscribeNewsletter(email.trim());
      setStatus('done');
      setFeedback('Thank you. Seasonal dispatches will arrive monthly.');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setFeedback(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    }
  };

  return (
    <footer className="no-print bg-[#252923] text-[#F7F5F0] mt-20">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-[#F7F5F0]/15">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <span className="font-serif text-3xl font-semibold tracking-tight block">
              Stayora
            </span>
            <p className="text-sm text-[#F7F5F0]/75 leading-relaxed max-w-sm">
              Independent heritage houses, highland estates, and coastal villas curated for architectural clarity and restorative travel.
            </p>
            <p className="text-xs text-[#F7F5F0]/60 leading-relaxed max-w-sm">
              {siteSettings?.sampleDataNotice ||
                'Illustrative sample portfolio: hotel names, room rates, availability, and reviews are curated demonstration records distinct from verified commercial hotel listings.'}
            </p>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs uppercase tracking-wider text-[#F7F5F0]/60 font-medium">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/hotels')}
                  className="text-[#F7F5F0]/85 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  All stays
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/hotels?offersOnly=true')}
                  className="text-[#F7F5F0]/85 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  Direct offers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="text-[#F7F5F0]/85 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  About &amp; FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenListProperty}
                  className="text-[#F7F5F0]/85 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  List your property
                </button>
              </li>
            </ul>
          </div>

          {/* Contact column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-xs uppercase tracking-wider text-[#F7F5F0]/60 font-medium">
              Concierge Desk
            </h3>
            <div className="space-y-2 text-sm text-[#F7F5F0]/80">
              <p>{siteSettings?.contactInfo.email || 'concierge@stayora.example.com'}</p>
              <p className="tabular-nums">{siteSettings?.contactInfo.phone || '+91 80 4128 9200'}</p>
              <p>{siteSettings?.contactInfo.officeAddress || '18 Indiranagar 100 Feet Road, Bengaluru'}</p>
              <p className="text-xs text-[#F7F5F0]/55">
                {siteSettings?.contactInfo.conciergeHours || 'Daily, 08:00 – 21:00 IST'}
              </p>
            </div>
          </div>

          {/* Newsletter column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-xs uppercase tracking-wider text-[#F7F5F0]/60 font-medium">
              Field Notes Dispatch
            </h3>
            <p className="text-sm text-[#F7F5F0]/75">
              Monthly notes on newly restored properties and seasonal travel windows.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5F0]/10 border border-[#F7F5F0]/25 text-[#FFFFFF] placeholder:text-[#F7F5F0]/45 focus:outline-none focus:border-[#B77B5C]"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="px-4 py-2.5 text-sm font-medium bg-[#B77B5C] text-[#FFFFFF] hover:bg-[#a66c4e] transition-colors cursor-pointer disabled:opacity-60"
              >
                {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
              </button>
              {feedback && (
                <p
                  className={`text-xs ${
                    status === 'error' ? 'text-[#f2a68d]' : 'text-[#c2ccb4]'
                  }`}
                >
                  {feedback}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F7F5F0]/55">
          <p>© {new Date().getFullYear()} Stayora Hospitality Curation. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Kochi</span>
            <span>Munnar</span>
            <span>Wayanad</span>
            <span>Goa</span>
            <span>Jaipur</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

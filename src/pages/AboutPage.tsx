import { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { StayoraImage } from '../components/StayoraImage';
import { stayoraApi } from '../services/stayoraApi';
import type { SiteSettings } from '../types/stayora';

interface AboutPageProps {
  siteSettings: SiteSettings | null;
}

const FAQS = [
  {
    question: 'How does Stayora verify room availability?',
    answer:
      'Every booking request checks night-by-night occupancy against confirmed reservations stored on our server. If overlapping confirmed bookings occupy all units of a room category, the reservation is blocked automatically before confirmation.',
  },
  {
    question: 'When is payment collected for a reservation?',
    answer:
      'In this release, Stayora operates a direct reservation confirmation workflow with no online card processing. Your itemized nightly rate and applicable taxes are locked on confirmation and settled directly with the property.',
  },
  {
    question: 'Are the hotel listings and reviews live commercial properties?',
    answer:
      'No. The eight properties, five regional destinations, rates, and sample guest reviews shown here are curated demonstration data built to showcase Stayora’s discovery, filtering, and availability engine.',
  },
  {
    question: 'What is the cancellation window?',
    answer:
      'Each property sets its own cancellation terms—typically free cancellation 5 to 10 days before arrival. Exact terms appear on the property page, checkout summary, and your printed confirmation.',
  },
];

export function AboutPage({ siteSettings }: AboutPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Booking & Itinerary Assistance');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await stayoraApi.submitContactInquiry({ name, email, phone, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-20">
      {/* Brand Story Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium">
            About Stayora
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252923] leading-[1.06]">
            Hospitality measured by stillness, craft, and place
          </h1>
          <p className="text-base text-[#252923]/80 leading-relaxed">
            Stayora was conceived for travellers who choose destinations around architecture, landscape, and quiet rhythm rather than star ratings alone. From nineteenth-century spice warehouses in Fort Kochi to sandstone courtyards in Jaipur, our collection highlights intimate properties where materials age gracefully and hospitality feels unscripted.
          </p>
          <p className="text-sm text-[#252923]/70 leading-relaxed border-t border-[#252923]/12 pt-4">
            {siteSettings?.sampleDataNotice ||
              'Illustrative sample portfolio: hotel names, room rates, availability, and reviews are curated demonstration records distinct from verified commercial hotel listings.'}
          </p>
        </div>
        <div className="lg:col-span-6 aspect-[4/3] bg-[#EBE6DC] overflow-hidden">
          <StayoraImage
            src="/src/assets/images/dest_kochi_heritage_1797517398818.jpg"
            alt="Limewashed courtyard arches and pool in Fort Kochi"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Contact Form & Concierge Info */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 border-t border-[#252923]/12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-2">
              Concierge &amp; Inquiries
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#252923]">
              Speak with our travel desk
            </h2>
            <p className="text-sm text-[#252923]/75 mt-2 leading-relaxed">
              Whether planning a multi-stop route between Kochi and Munnar or arranging a private family buyout, our desk responds within one business day.
            </p>
          </div>

          <div className="space-y-4 pt-2 text-sm text-[#252923]/85">
            <p className="flex items-center gap-3">
              <Mail size={16} className="text-[#727C62]" />
              <span>{siteSettings?.contactInfo.email || 'concierge@stayora.example.com'}</span>
            </p>
            <p className="flex items-center gap-3 tabular-nums">
              <Phone size={16} className="text-[#727C62]" />
              <span>{siteSettings?.contactInfo.phone || '+91 80 4128 9200'}</span>
            </p>
            <p className="flex items-start gap-3">
              <MapPin size={16} className="text-[#727C62] mt-0.5 shrink-0" />
              <span>{siteSettings?.contactInfo.officeAddress || '18 Indiranagar 100 Feet Road, Bengaluru 560038'}</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#252923]/12 p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 space-y-4">
              <h3 className="font-serif text-3xl text-[#252923]">Inquiry received</h3>
              <p className="text-sm text-[#252923]/75">
                Thank you for writing to Stayora. Your inquiry has been logged in our concierge system and a member of our team will follow up shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="font-serif text-2xl text-[#252923] mb-2">Send us a note</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#252923] mb-1">
                    Full name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#252923] mb-1">
                    Email address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#252923] mb-1">
                    Phone (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-[#252923] mb-1">
                    Topic
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                  >
                    <option value="Booking & Itinerary Assistance">Booking &amp; Itinerary Assistance</option>
                    <option value="Group or Estate Buyout">Group or Estate Buyout</option>
                    <option value="Property Partnership">Property Partnership</option>
                    <option value="Press & Editorial">Press &amp; Editorial</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-msg" className="block text-xs font-medium text-[#252923] mb-1">
                  Message *
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your travel dates, preferred region, or question..."
                  className="w-full px-3.5 py-2.5 bg-[#F7F5F0]/50 border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                />
              </div>

              {error && <p className="text-xs text-[#B77B5C]">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send inquiry'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="pt-12 border-t border-[#252923]/12 max-w-3xl">
        <p className="text-xs uppercase tracking-[0.15em] text-[#727C62] font-medium mb-2">
          Questions
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#252923] mb-8">
          Frequently asked questions
        </h2>

        <div className="divide-y divide-[#252923]/12 border-y border-[#252923]/12">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-serif text-xl text-[#252923]">{faq.question}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#252923]/60 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-[#252923]/75 leading-relaxed">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

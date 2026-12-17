import { useState } from 'react';
import { X } from 'lucide-react';
import { stayoraApi } from '../services/stayoraApi';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateToBooking: (reference: string) => void;
}

export function SignInModal({ open, onClose, onNavigateToBooking }: SignInModalProps) {
  const [email, setEmail] = useState('nandini.k@example.com');
  const [reference, setReference] = useState('STY-2026-1041');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const records = await stayoraApi.lookupBookings(email.trim(), reference.trim());
      if (records.length === 0) {
        setError('No reservation matched that email and booking reference.');
      } else {
        onClose();
        onNavigateToBooking(records[0].bookingReference);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to locate booking.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#252923]/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="bg-[#F7F5F0] border border-[#252923]/20 w-full max-w-md p-7 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-[#252923]/60 hover:text-[#252923] cursor-pointer"
          aria-label="Close reservation lookup"
        >
          <X size={20} />
        </button>

        <p className="text-xs uppercase tracking-wider text-[#727C62] font-medium mb-1">
          Guest Access
        </p>
        <h2 id="signin-modal-title" className="font-serif text-3xl text-[#252923] mb-2">
          Manage your reservation
        </h2>
        <p className="text-sm text-[#252923]/75 mb-6">
          Enter the email and booking reference from your confirmation to review stay details or print your itinerary.
        </p>

        <form onSubmit={handleLookup} className="space-y-4">
          <div>
            <label htmlFor="lookup-email" className="block text-xs font-medium text-[#252923] mb-1.5">
              Guest email
            </label>
            <input
              id="lookup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
            />
          </div>
          <div>
            <label htmlFor="lookup-ref" className="block text-xs font-medium text-[#252923] mb-1.5">
              Booking reference
            </label>
            <input
              id="lookup-ref"
              type="text"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="STY-2026-1041"
              className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm uppercase tabular-nums focus:outline-none focus:border-[#252923]"
            />
          </div>
          {error && <p className="text-xs text-[#B77B5C]">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Retrieving itinerary...' : 'View reservation'}
          </button>
        </form>
      </div>
    </div>
  );
}

interface ListPropertyModalProps {
  open: boolean;
  onClose: () => void;
}

export function ListPropertyModal({ open, onClose }: ListPropertyModalProps) {
  const [propertyName, setPropertyName] = useState('');
  const [destination, setDestination] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [roomCount, setRoomCount] = useState(8);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await stayoraApi.submitPropertyInquiry({
        propertyName,
        destination,
        contactName,
        email,
        roomCount,
        note,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit property details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#252923]/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-modal-title"
    >
      <div className="bg-[#F7F5F0] border border-[#252923]/20 w-full max-w-lg p-7 relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            onClose();
          }}
          className="absolute top-5 right-5 text-[#252923]/60 hover:text-[#252923] cursor-pointer"
          aria-label="Close property submission"
        >
          <X size={20} />
        </button>

        <p className="text-xs uppercase tracking-wider text-[#727C62] font-medium mb-1">
          Property Partnerships
        </p>
        <h2 id="property-modal-title" className="font-serif text-3xl text-[#252923] mb-2">
          List your property with Stayora
        </h2>

        {submitted ? (
          <div className="py-6 space-y-4">
            <p className="text-sm text-[#252923]/85 leading-relaxed">
              Thank you. Our curatorial team has recorded your submission for{' '}
              <strong>{propertyName}</strong> and will reply within three business days.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setPropertyName('');
                setDestination('');
                setContactName('');
                setEmail('');
                setNote('');
                onClose();
              }}
              className="px-6 py-2.5 bg-[#252923] text-[#FFFFFF] text-sm font-medium cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <p className="text-sm text-[#252923]/75">
              We partner with independent heritage houses, hillside retreats, and architectural villas across South Asia.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#252923] mb-1">
                  Property name
                </label>
                <input
                  type="text"
                  required
                  value={propertyName}
                  onChange={(e) => setPropertyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252923] mb-1">
                  Destination / region
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#252923] mb-1">
                  Contact name
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252923] mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252923] mb-1">
                Number of rooms or suites
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={roomCount}
                onChange={(e) => setRoomCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm tabular-nums focus:outline-none focus:border-[#252923]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#252923] mb-1">
                Architectural &amp; hospitality notes
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Briefly describe the architecture, setting, and year restored..."
                className="w-full px-3.5 py-2.5 bg-[#FFFFFF] border border-[#252923]/20 text-sm focus:outline-none focus:border-[#252923]"
              />
            </div>
            {error && <p className="text-xs text-[#B77B5C]">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#252923] text-[#FFFFFF] text-sm font-medium hover:bg-[#353b32] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit property inquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

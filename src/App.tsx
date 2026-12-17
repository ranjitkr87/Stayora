import { useEffect, useState } from 'react';
import { ListPropertyModal, SignInModal } from './components/AccountModals';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { BookingConfirmationPage } from './pages/BookingConfirmationPage';
import { BookingPage } from './pages/BookingPage';
import { HomePage } from './pages/HomePage';
import { HotelDetailPage } from './pages/HotelDetailPage';
import { HotelsPage } from './pages/HotelsPage';
import { stayoraApi } from './services/stayoraApi';
import type { SiteSettings } from './types/stayora';

function parseLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export default function App() {
  const [location, setLocation] = useState(parseLocation);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [listPropertyOpen, setListPropertyOpen] = useState(false);

  useEffect(() => {
    stayoraApi.getSiteSettings().then(setSiteSettings).catch(() => {});
  }, []);

  useEffect(() => {
    const onPopState = () => setLocation(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    const targetUrl = path.startsWith('/') ? path : `/${path}`;
    if (targetUrl !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', targetUrl);
    }
    setLocation(parseLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    const { pathname, search } = location;

    if (pathname === '/' || pathname === '') {
      return <HomePage siteSettings={siteSettings} onNavigate={navigate} />;
    }

    if (pathname === '/hotels') {
      return <HotelsPage queryString={search} onNavigate={navigate} />;
    }

    if (pathname.startsWith('/hotels/')) {
      const slug = decodeURIComponent(pathname.replace('/hotels/', '').replace(/\/$/, ''));
      return <HotelDetailPage slug={slug} queryString={search} onNavigate={navigate} />;
    }

    if (pathname.startsWith('/booking/')) {
      const roomId = Number(pathname.replace('/booking/', '').replace(/\/$/, ''));
      return <BookingPage roomId={roomId} queryString={search} onNavigate={navigate} />;
    }

    if (pathname.startsWith('/booking-confirmation/')) {
      const refId = decodeURIComponent(
        pathname.replace('/booking-confirmation/', '').replace(/\/$/, '')
      );
      return <BookingConfirmationPage referenceOrId={refId} onNavigate={navigate} />;
    }

    if (pathname === '/about') {
      return <AboutPage siteSettings={siteSettings} />;
    }

    return <HomePage siteSettings={siteSettings} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#252923]">
      <Navbar
        currentPath={location.pathname}
        onNavigate={navigate}
        onOpenSignIn={() => setSignInOpen(true)}
        onOpenListProperty={() => setListPropertyOpen(true)}
      />

      <main className="flex-1">{renderPage()}</main>

      <Footer
        siteSettings={siteSettings}
        onNavigate={navigate}
        onOpenListProperty={() => setListPropertyOpen(true)}
      />

      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        onNavigateToBooking={(ref) => navigate(`/booking-confirmation/${ref}`)}
      />

      <ListPropertyModal
        open={listPropertyOpen}
        onClose={() => setListPropertyOpen(false)}
      />
    </div>
  );
}

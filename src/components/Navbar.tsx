import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSignIn: () => void;
  onOpenListProperty: () => void;
}

export function Navbar({
  currentPath,
  onNavigate,
  onOpenSignIn,
  onOpenListProperty,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Discover', path: '/hotels' },
    { label: 'Destinations', path: '/#destinations' },
    { label: 'Offers', path: '/hotels?offersOnly=true' },
    { label: 'About', path: '/about' },
  ];

  const handleNavClick = (path: string) => {
    setMobileOpen(false);
    if (path === '/#destinations') {
      if (currentPath !== '/') {
        onNavigate('/');
        setTimeout(() => {
          document.getElementById('destinations')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById('destinations')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    onNavigate(path);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#F7F5F0]/95 backdrop-blur-sm border-b border-[#252923]/10">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('/')}
          className="font-serif text-[28px] leading-none font-semibold tracking-tight text-[#252923] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          Stayora
        </button>

        {/* Zone 2: Primary text navigation links */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive =
              item.path === '/hotels'
                ? currentPath === '/hotels'
                : currentPath === item.path;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.path)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer border-b ${
                  isActive
                    ? 'text-[#252923] border-[#B77B5C]'
                    : 'text-[#252923]/75 border-transparent hover:text-[#252923] hover:border-[#252923]/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenListProperty}
            className="text-sm font-medium text-[#252923]/75 hover:text-[#252923] whitespace-nowrap shrink-0 pb-0.5 border-b border-transparent hover:border-[#252923]/40 transition-colors cursor-pointer"
          >
            List your property
          </button>
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSignIn}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium bg-[#252923] text-[#FFFFFF] hover:bg-[#353b32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[#252923]/15 text-[#252923] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F7F5F0] border-t border-[#252923]/10 px-5 py-5 space-y-3">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item.path)}
              className="block w-full text-left py-2 text-base font-medium text-[#252923] border-b border-[#252923]/10 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenListProperty();
            }}
            className="block w-full text-left py-2 text-base font-medium text-[#252923] border-b border-[#252923]/10 cursor-pointer"
          >
            List your property
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSignIn();
            }}
            className="w-full mt-2 py-3 text-sm font-medium bg-[#252923] text-[#FFFFFF] cursor-pointer"
          >
            Sign in / Find reservation
          </button>
        </div>
      )}
    </header>
  );
}

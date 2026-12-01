import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';

interface NavbarProps {
  onOpenSettings: () => void;
  onOpenAuth: () => void;
  onOpenCart: () => void;
}

export function Navbar({ onOpenSettings, onOpenAuth, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalQuantity } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E1DA] bg-[#FAF9F6]/95 backdrop-blur-sm dark:border-[#2A2F2C] dark:bg-[#0F1110]/95">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#181715] whitespace-nowrap shrink-0 dark:text-[#F4F3EE]"
        >
          Gharana Tiffin
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#54504A] dark:text-[#B5B9B4]"
        >
          <a
            href="#menu"
            className="py-2 transition-colors hover:text-[#181715] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-[#F4F3EE]"
          >
            Menu
          </a>
          <a
            href="#plans"
            className="py-2 transition-colors hover:text-[#181715] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-[#F4F3EE]"
          >
            Plans
          </a>
          <a
            href="#kitchen"
            className="py-2 transition-colors hover:text-[#181715] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-[#F4F3EE]"
          >
            Kitchen
          </a>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={`Open settings and theme menu. Active theme: ${theme === 'dark' ? 'Dark' : 'Light'}`}
            className="cursor-pointer py-2 transition-colors hover:text-[#181715] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-[#F4F3EE]"
          >
            Settings ({theme === 'dark' ? 'Dark' : 'Light'})
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="cursor-pointer py-2 transition-colors hover:text-[#181715] hover:underline underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-[#F4F3EE] max-w-[140px] truncate"
          >
            {isAuthenticated && user ? user.name.split(' ')[0] : 'Sign In'}
          </button>
        </nav>

        {/* Zone 3: Single primary CTA + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open meal bag with ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}`}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#1B4D3E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#143B2F] whitespace-nowrap shrink-0 dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Meal Bag ({totalQuantity})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E4E1DA] text-[#181715] md:hidden dark:border-[#2A2F2C] dark:text-[#F4F3EE]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#E4E1DA] bg-[#FAF9F6] px-4 py-4 md:hidden dark:border-[#2A2F2C] dark:bg-[#0F1110]"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#menu"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-[#181715] hover:bg-[#F2F0EC] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
            >
              Daily Menu
            </a>
            <a
              href="#plans"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-[#181715] hover:bg-[#F2F0EC] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
            >
              Weekly Plans
            </a>
            <a
              href="#kitchen"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-[#181715] hover:bg-[#F2F0EC] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
            >
              Our Kitchen
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSettings();
              }}
              className="flex min-h-11 cursor-pointer items-center justify-between rounded-md px-3 text-left text-sm font-medium text-[#181715] hover:bg-[#F2F0EC] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
            >
              <span>Settings & Theme</span>
              <span className="text-xs text-[#54504A] dark:text-[#B5B9B4]">
                Active: {theme === 'dark' ? 'Dark' : 'Light'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth();
              }}
              className="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-left text-sm font-medium text-[#181715] hover:bg-[#F2F0EC] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
            >
              {isAuthenticated && user ? `Account (${user.name})` : 'Sign In / Create Account'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ApiDocsModal } from './components/ApiDocsModal';
import { AuthDrawer } from './components/AuthDrawer';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InitialLoader } from './components/InitialLoader';
import { MenuShowcase } from './components/MenuShowcase';
import { Navbar } from './components/Navbar';
import { PlansAndKitchenSection } from './components/PlansAndKitchenSection';
import { SettingsDrawer } from './components/SettingsDrawer';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { runInitialLoaderReveal, setupScrollAnimations } from './utils/gsapAnimations';

function GharanaExperience() {
  const [showLoader, setShowLoader] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [apiDocsOpen, setApiDocsOpen] = useState(false);

  const pageRootRef = useRef<HTMLDivElement | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);

  const { effectiveReducedMotion } = useTheme();

  // Initial loading reveal timeline
  useEffect(() => {
    const cleanup = runInitialLoaderReveal(
      loaderRef.current,
      pageRootRef.current,
      effectiveReducedMotion,
      () => setShowLoader(false)
    );
    return cleanup;
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Responsive GSAP ScrollTrigger parallax, scroll reveals, and dish staggers
  useEffect(() => {
    if (!pageRootRef.current) return;
    const cleanup = setupScrollAnimations(pageRootRef.current, effectiveReducedMotion);
    return cleanup;
  }, [effectiveReducedMotion]);

  return (
    <div ref={pageRootRef} className="min-h-screen bg-[#FAF9F6] text-[#181715] dark:bg-[#0F1110] dark:text-[#F4F3EE]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#1B4D3E] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <InitialLoader isVisible={showLoader} loaderRef={loaderRef} />

      <Navbar
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection
          onOrderNow={() => {
            document.getElementById('plans')?.scrollIntoView({
              behavior: effectiveReducedMotion ? 'auto' : 'smooth',
            });
          }}
        />
        <MenuShowcase />
        <PlansAndKitchenSection onOpenCart={() => setCartOpen(true)} />
      </main>

      <Footer
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenApiDocs={() => setApiDocsOpen(true)}
      />

      <SettingsDrawer isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AuthDrawer isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <ApiDocsModal isOpen={apiDocsOpen} onClose={() => setApiDocsOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <GharanaExperience />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

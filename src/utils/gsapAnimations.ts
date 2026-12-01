import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface AnimationConfig {
  enabled: boolean;
  revealDuration: number;
  revealY: number;
  staggerEach: number;
  parallaxDistancePercent: number;
  filterTransitionDuration: number;
}

/**
 * Resolves viewport- and accessibility-aware GSAP animation parameters.
 * Guarantees instant, displacement-free rendering when reduced motion is active.
 */
export function resolveAnimationConfig(options: {
  isMobile: boolean;
  reducedMotion: boolean;
}): AnimationConfig {
  if (options.reducedMotion) {
    return {
      enabled: false,
      revealDuration: 0,
      revealY: 0,
      staggerEach: 0,
      parallaxDistancePercent: 0,
      filterTransitionDuration: 0,
    };
  }

  if (options.isMobile) {
    return {
      enabled: true,
      revealDuration: 0.45,
      revealY: 16,
      staggerEach: 0.06,
      parallaxDistancePercent: 8,
      filterTransitionDuration: 0.24,
    };
  }

  return {
    enabled: true,
    revealDuration: 0.65,
    revealY: 26,
    staggerEach: 0.1,
    parallaxDistancePercent: 14,
    filterTransitionDuration: 0.32,
  };
}

/**
 * Executes the initial loading curtain reveal and above-the-fold hero entrance.
 * Uses only GPU-composited transform and opacity properties.
 */
export function runInitialLoaderReveal(
  loaderElement: HTMLElement | null,
  heroRoot: HTMLElement | null,
  reducedMotion: boolean,
  onComplete: () => void
): () => void {
  if (reducedMotion) {
    if (loaderElement) {
      gsap.set(loaderElement, { autoAlpha: 0 });
    }
    if (heroRoot) {
      const heroItems = heroRoot.querySelectorAll('.gsap-hero-enter');
      gsap.set(heroItems, { opacity: 1, y: 0, scale: 1, clearProps: 'transform,opacity' });
    }
    const timer = window.setTimeout(onComplete, 80);
    return () => window.clearTimeout(timer);
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete,
    });

    if (loaderElement) {
      const bar = loaderElement.querySelector('.gsap-loader-bar');
      if (bar) {
        tl.to(bar, { scaleX: 1, duration: 0.32, ease: 'power2.inOut' });
      }
      tl.to(loaderElement, {
        autoAlpha: 0,
        yPercent: -4,
        duration: 0.36,
        ease: 'power2.inOut',
      });
    }

    if (heroRoot) {
      const heroItems = heroRoot.querySelectorAll('.gsap-hero-enter');
      if (heroItems.length > 0) {
        tl.fromTo(
          heroItems,
          { opacity: 0, y: 20, force3D: true },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            clearProps: 'transform',
          },
          '-=0.18'
        );
      }
    }
  });

  return () => ctx.revert();
}

/**
 * Registers responsive ScrollTrigger animations for hero parallax, section reveals,
 * staggered dish highlight cards, and kitchen craftsmanship parallax.
 */
export function setupScrollAnimations(
  rootElement: HTMLElement,
  userReducedMotion: boolean
): () => void {
  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 768px)',
      isMobile: '(max-width: 767px)',
      prefersReduced: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isMobile, prefersReduced } = context.conditions ?? {};
      const config = resolveAnimationConfig({
        isMobile: Boolean(isMobile),
        reducedMotion: Boolean(prefersReduced || userReducedMotion),
      });

      const revealEls = gsap.utils.toArray<HTMLElement>('.gsap-reveal', rootElement);
      const dishCards = gsap.utils.toArray<HTMLElement>('.gsap-dish-card', rootElement);
      const heroParallaxEls = gsap.utils.toArray<HTMLElement>('.gsap-hero-parallax', rootElement);
      const kitchenParallaxEls = gsap.utils.toArray<HTMLElement>(
        '.gsap-kitchen-parallax',
        rootElement
      );

      if (!config.enabled) {
        gsap.set([...revealEls, ...dishCards], {
          opacity: 1,
          y: 0,
          clearProps: 'transform,opacity',
        });
        gsap.set([...heroParallaxEls, ...kitchenParallaxEls], {
          yPercent: 0,
          scale: 1,
          clearProps: 'transform',
        });
        return;
      }

      // 1. Parallax Hero Image
      heroParallaxEls.forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -config.parallaxDistancePercent / 2, scale: 1.08, force3D: true },
          {
            yPercent: config.parallaxDistancePercent / 2,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('section') || img,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // 2. Kitchen Craftsmanship Split Parallax
      kitchenParallaxEls.forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.06, force3D: true },
          {
            yPercent: 6,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('section') || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          }
        );
      });

      // 3. Smooth Section Scrolling Reveals
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: config.revealY, force3D: true },
          {
            opacity: 1,
            y: 0,
            duration: config.revealDuration,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // 4. Staggered Dish Highlights Reveal
      if (dishCards.length > 0) {
        const menuGrid = dishCards[0].closest('.gsap-dish-grid') || dishCards[0].parentElement;
        gsap.fromTo(
          dishCards,
          { opacity: 0, y: config.revealY, scale: 0.985, force3D: true },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: config.revealDuration,
            stagger: { each: config.staggerEach, from: 'start' },
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: menuGrid || dishCards[0],
              start: 'top 86%',
              once: true,
            },
          }
        );
      }
    },
    rootElement
  );

  ScrollTrigger.refresh();

  return () => {
    mm.revert();
  };
}

/**
 * Animates smooth menu item transitions when filtering categories or searching dishes.
 */
export function animateMenuFilterTransition(
  gridContainer: HTMLElement | null,
  reducedMotion: boolean
): void {
  if (!gridContainer) return;
  const cards = gridContainer.querySelectorAll<HTMLElement>('.gsap-dish-card');
  if (cards.length === 0) return;

  if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set(cards, { opacity: 1, y: 0, scale: 1, clearProps: 'transform,opacity' });
    return;
  }

  gsap.killTweensOf(cards);
  gsap.fromTo(
    cards,
    { opacity: 0, y: 14, scale: 0.985, force3D: true },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.34,
      stagger: 0.055,
      ease: 'power2.out',
      clearProps: 'transform',
    }
  );
}

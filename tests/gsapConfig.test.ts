import { describe, expect, it } from 'vitest';
import { resolveAnimationConfig } from '../src/utils/gsapAnimations';

describe('GSAP responsive and accessibility animation configuration', () => {
  it('disables motion completely when reducedMotion is true', () => {
    const config = resolveAnimationConfig({ isMobile: false, reducedMotion: true });
    expect(config.enabled).toBe(false);
    expect(config.revealDuration).toBe(0);
    expect(config.revealY).toBe(0);
    expect(config.parallaxDistancePercent).toBe(0);
    expect(config.staggerEach).toBe(0);
  });

  it('calibrates tighter displacement and faster timing on mobile viewports', () => {
    const mobile = resolveAnimationConfig({ isMobile: true, reducedMotion: false });
    const desktop = resolveAnimationConfig({ isMobile: false, reducedMotion: false });

    expect(mobile.enabled).toBe(true);
    expect(desktop.enabled).toBe(true);
    expect(mobile.revealY).toBeLessThan(desktop.revealY);
    expect(mobile.parallaxDistancePercent).toBeLessThan(desktop.parallaxDistancePercent);
    expect(mobile.revealDuration).toBeLessThan(desktop.revealDuration);
  });
});

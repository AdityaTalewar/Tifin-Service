import React, { useEffect, useRef, useState } from 'react';
import { Flame, Plus, Search, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';
import type { MenuCategory, MenuItem } from '../types/tiffin';
import { ApiRequestError, apiFetch } from '../utils/api';
import { animateMenuFilterTransition } from '../utils/gsapAnimations';

interface CategoryTab {
  id: MenuCategory;
  label: string;
}

const CATEGORY_TABS: CategoryTab[] = [
  { id: 'all', label: 'All Tiffins' },
  { id: 'north', label: 'North Indian' },
  { id: 'coastal', label: 'Coastal' },
  { id: 'thali', label: 'Balanced Thali' },
  { id: 'vegan', label: 'Plant-Based' },
];

export function MenuShowcase() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasLoadedOnce = useRef(false);

  const { addDishToBag } = useCart();
  const { effectiveReducedMotion } = useTheme();

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set('category', activeCategory);
        if (searchQuery.trim()) {
          params.set('search', searchQuery.trim());
        }
        const data = await apiFetch<{ items: MenuItem[] }>(`/api/menu?${params.toString()}`, {
          signal: controller.signal,
        });
        setItems(data.items);
        if (hasLoadedOnce.current) {
          requestAnimationFrame(() => {
            animateMenuFilterTransition(gridRef.current, effectiveReducedMotion);
          });
        } else {
          hasLoadedOnce.current = true;
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(
          err instanceof ApiRequestError
            ? err.message
            : 'Unable to load daily tiffin menu. Please retry.'
        );
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [activeCategory, searchQuery, effectiveReducedMotion]);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % CATEGORY_TABS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + CATEGORY_TABS.length) % CATEGORY_TABS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = CATEGORY_TABS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const nextTab = CATEGORY_TABS[nextIndex];
    setActiveCategory(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleAddDish = (dish: MenuItem) => {
    addDishToBag(dish);
    setRecentlyAddedId(dish.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === dish.id ? null : prev));
    }, 1200);
  };

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="border-b border-[#E4E1DA] py-16 md:py-24 dark:border-[#2A2F2C]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="gsap-reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#54504A] dark:text-[#B5B9B4]">
              01. Today’s Rotating Dabba Menu
            </p>
            <h2
              id="menu-heading"
              className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-[#181715] sm:text-4xl dark:text-[#F4F3EE]"
            >
              Signature Dish Highlights
            </h2>
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="menu-search" className="sr-only">
              Search dishes or ingredients
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#54504A] dark:text-[#B5B9B4]"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by dish or spice..."
                className="min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white pl-10 pr-4 text-sm text-[#181715] placeholder:text-[#736E66] transition-colors focus:border-[#1B4D3E] focus:outline-none dark:border-[#2A2F2C] dark:bg-[#171A18] dark:text-[#F4F3EE] dark:placeholder:text-[#8E938D] dark:focus:border-[#6EE7B7]"
              />
            </div>
          </div>
        </div>

        {/* Interactive Category Tabs with WCAG Arrow Keyboard Support */}
        <div className="gsap-reveal mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter tiffin dishes by cuisine or diet"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E4E1DA] bg-[#F2F0EC] p-1 dark:border-[#2A2F2C] dark:bg-[#171A18]"
          >
            {CATEGORY_TABS.map((tab, idx) => {
              const selected = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`menu-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls="menu-results-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveCategory(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-10 cursor-pointer rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-white text-[#181715] shadow-sm dark:bg-[#2A6F5A] dark:text-white'
                      : 'text-[#54504A] hover:text-[#181715] dark:text-[#B5B9B4] dark:hover:text-[#F4F3EE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#54504A] tabular-nums dark:text-[#B5B9B4]" aria-live="polite">
            {loading ? 'Updating menu...' : `Showing ${items.length} curated ${items.length === 1 ? 'tiffin' : 'tiffins'}`}
          </p>
        </div>

        {/* Dish Highlights Grid */}
        <div
          id="menu-results-panel"
          role="tabpanel"
          aria-labelledby={`menu-tab-${activeCategory}`}
          className="mt-8"
        >
          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 p-6 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
            >
              <p className="font-semibold">Menu temporarily unavailable</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={() => setActiveCategory((prev) => prev)}
                className="mt-4 min-h-10 cursor-pointer rounded-lg border border-red-400 px-4 py-2 text-xs font-semibold hover:bg-red-100 dark:border-red-700 dark:hover:bg-red-900/50"
              >
                Retry Loading Menu
              </button>
            </div>
          ) : loading && items.length === 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  aria-hidden="true"
                  className="overflow-hidden rounded-xl border border-[#E4E1DA] bg-white p-5 dark:border-[#2A2F2C] dark:bg-[#171A18]"
                >
                  <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-[#F2F0EC] dark:bg-[#1F2320]" />
                  <div className="mt-5 h-5 w-2/3 animate-pulse rounded bg-[#F2F0EC] dark:bg-[#1F2320]" />
                  <div className="mt-3 h-4 w-full animate-pulse rounded bg-[#F2F0EC] dark:bg-[#1F2320]" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-[#E4E1DA] bg-white p-10 text-center dark:border-[#2A2F2C] dark:bg-[#171A18]">
              <p className="font-display text-xl font-semibold text-[#181715] dark:text-[#F4F3EE]">
                No tiffins match your filter
              </p>
              <p className="mt-2 text-sm text-[#54504A] dark:text-[#B5B9B4]">
                Try clearing your ingredient search or switching back to all regional tiffins.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-5 min-h-11 cursor-pointer rounded-lg bg-[#1B4D3E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#143B2F] dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
              >
                Reset Menu Filters
              </button>
            </div>
          ) : (
            <div
              ref={gridRef}
              className="gsap-dish-grid grid grid-cols-1 gap-8 md:grid-cols-2"
            >
              {items.map((dish) => {
                const isAdded = recentlyAddedId === dish.id;
                return (
                  <article
                    key={dish.id}
                    className="gsap-dish-card group flex flex-col overflow-hidden rounded-xl border border-[#E4E1DA] bg-white transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#2A2F2C] dark:bg-[#171A18]"
                  >
                    {/* Uniform 4:3 Photography Frame */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2F0EC] dark:bg-[#1F2320]">
                      {!failedImages[dish.id] ? (
                        <img
                          src={dish.imageUrl}
                          alt={dish.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [dish.id]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                          <UtensilsCrossed
                            className="h-8 w-8 text-[#1B4D3E] dark:text-[#6EE7B7]"
                            aria-hidden="true"
                          />
                          <span className="mt-2 text-sm font-medium">{dish.name}</span>
                        </div>
                      )}
                    </div>

                    {/* Clean Unboxed Metadata + Dish Content */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#54504A] dark:text-[#B5B9B4]">
                          <span>{dish.region}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Flame className="h-3.5 w-3.5 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                            <span>{dish.spiceLevel}</span>
                          </span>
                          {dish.isVegan && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Vegan</span>
                            </>
                          )}
                          {dish.isGlutenFree && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Gluten-Free</span>
                            </>
                          )}
                        </div>

                        <div className="mt-2.5 flex items-baseline justify-between gap-4">
                          <h3 className="font-display text-xl font-semibold text-[#181715] dark:text-[#F4F3EE]">
                            {dish.name}
                          </h3>
                          <span className="font-mono text-base font-medium tabular-nums text-[#181715] shrink-0 dark:text-[#F4F3EE]">
                            ${dish.priceUsd.toFixed(2)}
                          </span>
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#54504A] dark:text-[#B5B9B4]">
                          {dish.description}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E1DA] pt-4 dark:border-[#2A2F2C]">
                        <div className="flex items-center gap-2 text-xs text-[#54504A] tabular-nums dark:text-[#B5B9B4]">
                          <span>{dish.calories} kcal</span>
                          <span aria-hidden="true">·</span>
                          <span>{dish.proteinGrams}g protein</span>
                          <span aria-hidden="true">·</span>
                          <span>{dish.prepLeadNote}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddDish(dish)}
                          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1B4D3E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#143B2F] whitespace-nowrap shrink-0 dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
                        >
                          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{isAdded ? 'Added to Bag' : 'Add to Bag'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

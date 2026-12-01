import { useEffect, useState } from 'react';
import { Check, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import type { TiffinPlan } from '../types/tiffin';
import { apiFetch } from '../utils/api';

interface PlansAndKitchenSectionProps {
  onOpenCart: () => void;
}

const KITCHEN_IMAGE_URL = '/src/assets/images/kitchen_artisan_prep_1796118580242.jpg';

export function PlansAndKitchenSection({ onOpenCart }: PlansAndKitchenSectionProps) {
  const [plans, setPlans] = useState<TiffinPlan[]>([]);
  const [kitchenImageError, setKitchenImageError] = useState(false);
  const { addPlanToBag } = useCart();

  useEffect(() => {
    apiFetch<{ plans: TiffinPlan[] }>('/api/plans')
      .then((res) => setPlans(res.plans))
      .catch(() => setPlans([]));
  }, []);

  return (
    <>
      {/* 02. Weekly Subscription Plans */}
      <section
        id="plans"
        aria-labelledby="plans-heading"
        className="border-b border-[#E4E1DA] bg-[#F2F0EC]/60 py-16 md:py-24 dark:border-[#2A2F2C] dark:bg-[#171A18]/50"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#54504A] dark:text-[#B5B9B4]">
              02. Recurring Subscriptions
            </p>
            <h2
              id="plans-heading"
              className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-[#181715] sm:text-4xl dark:text-[#F4F3EE]"
            >
              Predictable weekday meals without grocery prep.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#54504A] dark:text-[#B5B9B4]">
              Every plan arrives in sanitized thermal steel dabbas and includes flexible morning skips before 8:00 AM.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="gsap-reveal flex flex-col justify-between rounded-xl border border-[#E4E1DA] bg-white p-6 dark:border-[#2A2F2C] dark:bg-[#171A18]"
              >
                <div>
                  <p className="text-xs text-[#54504A] dark:text-[#B5B9B4]">{plan.cadence}</p>
                  <div className="mt-2 flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-xl font-semibold text-[#181715] dark:text-[#F4F3EE]">
                      {plan.name}
                    </h3>
                    <span className="font-mono text-xl font-medium tabular-nums text-[#181715] shrink-0 dark:text-[#F4F3EE]">
                      ${plan.priceUsd.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#54504A] dark:text-[#B5B9B4]">
                    {plan.mealsIncluded}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#1B4D3E] dark:text-[#6EE7B7]">
                    {plan.savingsNote}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-[#E4E1DA] pt-4 text-sm text-[#54504A] dark:border-[#2A2F2C] dark:text-[#B5B9B4]">
                    {plan.highlights.map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4D3E] dark:text-[#6EE7B7]"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addPlanToBag(plan);
                    onOpenCart();
                  }}
                  className="mt-6 min-h-11 w-full cursor-pointer rounded-lg border border-[#1B4D3E] bg-transparent px-4 py-2.5 text-xs font-semibold text-[#1B4D3E] transition-colors duration-150 hover:bg-[#1B4D3E] hover:text-white dark:border-[#6EE7B7] dark:text-[#6EE7B7] dark:hover:bg-[#2A6F5A] dark:hover:text-white"
                >
                  Select {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Morning Kitchen Craftsmanship & Verified Reviews */}
      <section
        id="kitchen"
        aria-labelledby="kitchen-heading"
        className="border-b border-[#E4E1DA] py-16 md:py-24 dark:border-[#2A2F2C]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="gsap-reveal lg:col-span-7">
              <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-[#E4E1DA] bg-[#F2F0EC] aspect-[16/9] lg:aspect-auto dark:border-[#2A2F2C] dark:bg-[#171A18]">
                {!kitchenImageError ? (
                  <img
                    src={KITCHEN_IMAGE_URL}
                    alt="Sunlit artisanal kitchen counter with copper degchi pots, whole green cardamom, turmeric, cinnamon, and fresh cilantro."
                    referrerPolicy="no-referrer"
                    onError={() => setKitchenImageError(true)}
                    className="gsap-kitchen-parallax h-full w-full object-cover will-change-transform"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-8">
                    <UtensilsCrossed className="h-10 w-10 text-[#1B4D3E] dark:text-[#6EE7B7]" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>

            <div className="gsap-reveal flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#54504A] dark:text-[#B5B9B4]">
                  03. Kitchen Standards & Subscriber Notes
                </p>
                <h2
                  id="kitchen-heading"
                  className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-[#181715] dark:text-[#F4F3EE]"
                >
                  Whole-spice tempering at 6:30 AM. Zero industrial shortcuts.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#54504A] dark:text-[#B5B9B4]">
                  We roast coriander, Tellicherry pepper, and cumin in small batches each morning, using cold-pressed mustard and sesame oils with zero artificial thickeners or preservatives.
                </p>
              </div>

              <div className="mt-8 space-y-6 border-t border-[#E4E1DA] pt-6 dark:border-[#2A2F2C]">
                <blockquote className="text-sm leading-relaxed text-[#181715] dark:text-[#F4F3EE]">
                  “Switching our studio lunch to Gharana saved our team four hours of daily meal planning and cut all disposable container waste to zero.”
                  <footer className="mt-2 text-xs text-[#54504A] dark:text-[#B5B9B4]">
                    Priya Deshmukh · Product Lead, FinStack Analytics
                  </footer>
                </blockquote>

                <blockquote className="border-t border-[#E4E1DA] pt-4 text-sm leading-relaxed text-[#181715] dark:border-[#2A2F2C] dark:text-[#F4F3EE]">
                  “The Malabar coconut curry and soft phulkas arrive piping hot at 12:15 PM like clockwork—light enough for afternoon focus.”
                  <footer className="mt-2 text-xs text-[#54504A] dark:text-[#B5B9B4]">
                    Rohan Kulkarni · Principal Architect, Studio K
                  </footer>
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

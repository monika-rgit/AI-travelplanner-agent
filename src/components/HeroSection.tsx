/**
 * Hero section featuring a panoramic travel photograph, concise description,
 * and a clear call to action that scrolls smoothly to the travel details form.
 */

import { useState } from 'react';
import { ArrowDown, Compass } from 'lucide-react';

interface HeroSectionProps {
  onStartPlanning: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_india_journey_1798519438279.jpg';

export function HeroSection({ onStartPlanning }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="bg-white border-b border-slate-200 print:hidden">
      <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial intro */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#0f4c4c]">
              Smart Itinerary Assistant · Estimates in Indian Rupees
            </p>
            <h1 className="mt-4 text-balance font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-slate-900">
              AI Travel Planner Agent
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              Plan practical, personalized journeys across India. Enter your destination, starting
              city, budget in INR, days, and food preference to generate a structured day-wise
              itinerary, realistic expense breakdown, local food guide, and travel tips.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onStartPlanning}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c4c] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0a3838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
              >
                Start Planning
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#sample-trips"
                className="text-sm font-medium text-slate-700 underline underline-offset-4 transition-colors hover:text-[#0f4c4c] whitespace-nowrap shrink-0"
              >
                Explore sample trips
              </a>
            </div>
          </div>

          {/* Right panoramic photograph with safe fallback */}
          <div className="lg:col-span-6">
            <div className="relative h-64 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-80 lg:h-full lg:min-h-[340px]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Golden hour view overlooking green tea plantations and a winding mountain road in the Nilgiri hills of South India"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0f4c4c] via-[#1b5e5e] to-slate-900 p-8 text-center text-white">
                  <Compass className="h-10 w-10 text-teal-200" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl font-medium">
                    Thoughtful Journeys Across India
                  </p>
                  <p className="mt-1 text-sm text-teal-100/80">
                    Personalized itineraries built around your budget
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 via-slate-950/25 to-transparent px-5 py-4">
                <p className="text-xs font-medium text-white/95">
                  Nilgiri Hills, South India · Indicative budget-aware planning
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width concise capability row below hero split */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-lg font-semibold text-slate-900">Day-wise Schedules</p>
            <p className="mt-1 text-sm text-slate-600">
              Morning, afternoon, and evening plans balanced for relaxed travel.
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-slate-900">Budget in INR</p>
            <p className="mt-1 text-sm text-slate-600">
              Transparent estimates for travel, stay, food, and sightseeing.
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-slate-900">Food Preferences</p>
            <p className="mt-1 text-sm text-slate-600">
              Tailored Vegetarian, Non-Vegetarian, or mixed dining suggestions.
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-slate-900">Print & Copy Ready</p>
            <p className="mt-1 text-sm text-slate-600">
              Save your complete plan to clipboard or print cleanly for your trip.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

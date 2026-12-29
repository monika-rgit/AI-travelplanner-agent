/**
 * Quick-load Sample Trips section showcasing Test 1 (Ooty), Test 2 (Goa),
 * and a family Jaipur trip. Clicking "Load into Form" fills the form inputs
 * so users can test live Gemini generation quickly without typing from scratch.
 */

import { useState } from 'react';
import { ArrowUpRight, Map } from 'lucide-react';
import { SAMPLE_PRESETS, type SamplePreset } from '../data/samplePresets';
import type { TravelFormInput } from '../types/travel';

interface SampleTripsSectionProps {
  onSelectPreset: (values: TravelFormInput) => void;
}

function PresetCard({
  preset,
  onSelect,
}: {
  preset: SamplePreset;
  onSelect: () => void;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {!imageError ? (
          <img
            src={preset.image}
            alt={preset.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f4c4c] to-slate-800 text-teal-100">
            <Map className="h-8 w-8" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-slate-500">From {preset.formValues.startingLocation}</p>
        <h3 className="mt-1 font-display text-xl font-semibold text-slate-900">
          {preset.label}
        </h3>
        <p className="mt-2 text-sm text-slate-600">{preset.summary}</p>

        <div className="mt-5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onSelect}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0f4c4c] transition-colors hover:text-[#0a3838] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
          >
            Load into form
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function SampleTripsSection({ onSelectPreset }: SampleTripsSectionProps) {
  return (
    <section
      id="sample-trips"
      className="border-t border-slate-200 bg-white py-14 print:hidden"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-medium text-[#0f4c4c]">Quick Examples</p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-slate-900">
            Try a sample itinerary
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Select any example below to pre-fill the travel form with realistic inputs, then click{' '}
            <span className="font-medium text-slate-900">Generate My Travel Plan</span> to create a
            fresh AI itinerary.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SAMPLE_PRESETS.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              onSelect={() => onSelectPreset(preset.formValues)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Travel Details Input Form.
 * Collects all 7 user inputs with clear labels, segmented option buttons,
 * accessible inline validation messages, and working Generate / Clear controls.
 */

import type { FormEvent } from 'react';
import { Loader2, RotateCcw, Send } from 'lucide-react';
import type {
  FoodPreference,
  TravelFormInput,
  TravelType,
  ValidationErrors,
} from '../types/travel';

interface TravelFormProps {
  form: TravelFormInput;
  errors: ValidationErrors;
  isLoading: boolean;
  apiError: string | null;
  onChange: (field: keyof TravelFormInput, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
}

const TRAVEL_TYPES: TravelType[] = ['Family', 'Friends', 'Solo', 'Adventure'];
const FOOD_PREFERENCES: FoodPreference[] = ['Vegetarian', 'Non-Vegetarian', 'Any'];

export function TravelForm({
  form,
  errors,
  isLoading,
  apiError,
  onChange,
  onSubmit,
  onClear,
}: TravelFormProps) {
  return (
    <section id="planner" className="mx-auto max-w-4xl px-6 py-14 print:hidden">
      <div className="mb-8">
        <p className="text-xs font-medium text-[#0f4c4c]">Trip Requirements</p>
        <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-slate-900">
          Tell us about your trip
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Enter your travel details below. Every cost estimate is generated in Indian Rupees (INR)
          based on practical travel assumptions.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Destination */}
          <div>
            <label
              htmlFor="destination"
              className="block text-sm font-medium text-slate-900"
            >
              Destination <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              id="destination"
              name="destination"
              type="text"
              value={form.destination}
              onChange={(e) => onChange('destination', e.target.value)}
              placeholder="e.g., Ooty, Goa, Jaipur"
              aria-invalid={Boolean(errors.destination)}
              aria-describedby={errors.destination ? 'destination-error' : undefined}
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.destination
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0f4c4c] focus:ring-[#0f4c4c]/15'
              }`}
            />
            {errors.destination && (
              <p
                id="destination-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700"
              >
                {errors.destination}
              </p>
            )}
          </div>

          {/* Starting Location */}
          <div>
            <label
              htmlFor="startingLocation"
              className="block text-sm font-medium text-slate-900"
            >
              Starting location <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              id="startingLocation"
              name="startingLocation"
              type="text"
              value={form.startingLocation}
              onChange={(e) => onChange('startingLocation', e.target.value)}
              placeholder="e.g., Chennai, Bengaluru, Delhi"
              aria-invalid={Boolean(errors.startingLocation)}
              aria-describedby={
                errors.startingLocation ? 'startingLocation-error' : undefined
              }
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.startingLocation
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#0f4c4c] focus:ring-[#0f4c4c]/15'
              }`}
            />
            {errors.startingLocation && (
              <p
                id="startingLocation-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700"
              >
                {errors.startingLocation}
              </p>
            )}
          </div>

          {/* Total Budget in INR */}
          <div>
            <label
              htmlFor="budget"
              className="block text-sm font-medium text-slate-900"
            >
              Total budget (₹ INR) <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <div className="relative mt-1.5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500"
              >
                ₹
              </span>
              <input
                id="budget"
                name="budget"
                type="number"
                min="500"
                step="500"
                inputMode="numeric"
                value={form.budget}
                onChange={(e) => onChange('budget', e.target.value)}
                placeholder="10000"
                aria-invalid={Boolean(errors.budget)}
                aria-describedby={errors.budget ? 'budget-error' : 'budget-hint'}
                className={`block w-full rounded-lg border bg-white pl-8 pr-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.budget
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#0f4c4c] focus:ring-[#0f4c4c]/15'
                }`}
              />
            </div>
            {errors.budget ? (
              <p
                id="budget-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-700"
              >
                {errors.budget}
              </p>
            ) : (
              <p id="budget-hint" className="mt-1.5 text-xs text-slate-500">
                Combined total for all travellers.
              </p>
            )}
          </div>

          {/* Days & Travellers side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="days"
                className="block text-sm font-medium text-slate-900"
              >
                Travel days <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id="days"
                name="days"
                type="number"
                min="1"
                max="30"
                step="1"
                inputMode="numeric"
                value={form.days}
                onChange={(e) => onChange('days', e.target.value)}
                placeholder="3"
                aria-invalid={Boolean(errors.days)}
                aria-describedby={errors.days ? 'days-error' : undefined}
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.days
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#0f4c4c] focus:ring-[#0f4c4c]/15'
                }`}
              />
              {errors.days && (
                <p
                  id="days-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-700"
                >
                  {errors.days}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="travellers"
                className="block text-sm font-medium text-slate-900"
              >
                Travellers <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id="travellers"
                name="travellers"
                type="number"
                min="1"
                max="50"
                step="1"
                inputMode="numeric"
                value={form.travellers}
                onChange={(e) => onChange('travellers', e.target.value)}
                placeholder="2"
                aria-invalid={Boolean(errors.travellers)}
                aria-describedby={errors.travellers ? 'travellers-error' : undefined}
                className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.travellers
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-[#0f4c4c] focus:ring-[#0f4c4c]/15'
                }`}
              />
              {errors.travellers && (
                <p
                  id="travellers-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-red-700"
                >
                  {errors.travellers}
                </p>
              )}
            </div>
          </div>

          {/* Travel Type segmented selector */}
          <fieldset>
            <legend className="block text-sm font-medium text-slate-900">
              Travel type
            </legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TRAVEL_TYPES.map((type) => {
                const isSelected = form.travelType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChange('travelType', type)}
                    className={`min-h-[42px] rounded-lg border px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c] ${
                      isSelected
                        ? 'border-[#0f4c4c] bg-[#0f4c4c] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Food Preference segmented selector */}
          <fieldset>
            <legend className="block text-sm font-medium text-slate-900">
              Food preference
            </legend>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {FOOD_PREFERENCES.map((pref) => {
                const isSelected = form.foodPreference === pref;
                return (
                  <button
                    key={pref}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChange('foodPreference', pref)}
                    className={`min-h-[42px] rounded-lg border px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c] ${
                      isSelected
                        ? 'border-[#0f4c4c] bg-[#0f4c4c] text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {pref}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* API / Network Error Banner */}
        {apiError && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <p className="font-semibold">Could not generate travel plan</p>
            <p className="mt-0.5 text-red-700">{apiError}</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onClear}
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear Form
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0f4c4c] px-6 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#0a3838] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Generating itinerary…
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                Generate My Travel Plan
              </>
            )}
          </button>
        </div>

        {isLoading && (
          <p className="mt-4 text-center text-xs text-slate-500">
            Consulting Google Gemini to build your personalized day-wise schedule and INR budget
            breakdown…
          </p>
        )}
      </form>
    </section>
  );
}

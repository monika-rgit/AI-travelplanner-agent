/**
 * AI Travel Planner Agent — Main Application Component.
 *
 * Coordinates:
 * - Form state & inline validation
 * - Calling the backend POST /api/generate-plan endpoint (Google Gemini API)
 * - Displaying loading, error, and structured itinerary states
 * - Sample trip preset selection, Clear Form, and Generate Another Plan actions
 */

import { useState, type FormEvent } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ItineraryView } from './components/ItineraryView';
import { SampleTripsSection } from './components/SampleTripsSection';
import { TravelForm } from './components/TravelForm';
import type {
  TravelFormInput,
  TravelPlan,
  TravelPlanRequest,
  ValidationErrors,
} from './types/travel';
import { validateTravelForm } from './utils/validation';

const EMPTY_FORM: TravelFormInput = {
  destination: '',
  startingLocation: '',
  budget: '',
  days: '3',
  travellers: '2',
  travelType: 'Friends',
  foodPreference: 'Vegetarian',
};

export default function App() {
  const [form, setForm] = useState<TravelFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    request: TravelPlanRequest;
    plan: TravelPlan;
  } | null>(null);

  /** Updates a single form field and clears its inline error once edited */
  function handleFieldChange(field: keyof TravelFormInput, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field as keyof ValidationErrors];
      return next;
    });
    if (apiError) {
      setApiError(null);
    }
  }

  /** Smoothly scrolls the user to the travel details form and focuses destination */
  function scrollToPlanner() {
    const plannerElement = document.getElementById('planner');
    plannerElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      document.getElementById('destination')?.focus({ preventScroll: true });
    }, 350);
  }

  /** Clears all form fields, validation errors, and previous errors */
  function handleClearForm() {
    setForm(EMPTY_FORM);
    setErrors({});
    setApiError(null);
  }

  /** Loads a sample preset into the form and scrolls to the form */
  function handleSelectPreset(values: TravelFormInput) {
    setForm(values);
    setErrors({});
    setApiError(null);
    setResult(null);
    scrollToPlanner();
  }

  /** Resets the view to plan a fresh itinerary while keeping the form ready */
  function handleGenerateAnother() {
    setResult(null);
    setApiError(null);
    scrollToPlanner();
  }

  /** Validates the form and calls our secure backend endpoint powered by Gemini */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError(null);

    const validation = validateTravelForm(form);
    if (!validation.isValid || !validation.payload) {
      setErrors(validation.errors);
      // Focus the first field with a validation error for accessibility
      const firstErrorField = Object.keys(validation.errors)[0];
      if (firstErrorField) {
        document.getElementById(firstErrorField)?.focus();
      }
      return;
    }

    setErrors({});
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validation.payload),
      });

      let data: { request?: TravelPlanRequest; plan?: TravelPlan; error?: string } = {};
      try {
        data = await response.json();
      } catch {
        throw new Error('Received an unexpected response from the server. Please try again.');
      }

      if (!response.ok) {
        throw new Error(
          data.error || 'Unable to generate your travel plan right now. Please try again.'
        );
      }

      if (!data.plan || !data.request) {
        throw new Error('The travel plan response was incomplete. Please try again.');
      }

      setResult({ request: data.request, plan: data.plan });

      // Smoothly bring the generated itinerary into view
      setTimeout(() => {
        document
          .getElementById('itinerary-results')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      const message =
        err instanceof TypeError
          ? 'Network error: Unable to reach the server. Please check your internet connection and try again.'
          : err instanceof Error
            ? err.message
            : 'An unexpected error occurred while generating your travel plan.';
      setApiError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <Header onPlanClick={scrollToPlanner} />

      <main className="flex-1">
        <HeroSection onStartPlanning={scrollToPlanner} />

        <TravelForm
          form={form}
          errors={errors}
          isLoading={isLoading}
          apiError={apiError}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          onClear={handleClearForm}
        />

        {result && (
          <ItineraryView
            request={result.request}
            plan={result.plan}
            onGenerateAnother={handleGenerateAnother}
          />
        )}

        <SampleTripsSection onSelectPreset={handleSelectPreset} />
        <HowItWorksSection />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 print:hidden">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display font-semibold text-slate-800">
            AI Travel Planner Agent
          </p>
          <p className="text-xs">
            Estimates are indicative guidelines in Indian Rupees (INR) · Verify bookings independently
          </p>
        </div>
      </footer>
    </div>
  );
}

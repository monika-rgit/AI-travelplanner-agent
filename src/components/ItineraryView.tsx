/**
 * Displays the complete AI-generated travel plan in a clear, printable layout:
 * - Destination overview & trip metadata
 * - Honest budget sufficiency check & itemized INR expense table
 * - Day-wise itinerary (Morning, Afternoon, Evening)
 * - Popular tourist attractions
 * - Local food recommendations
 * - Useful travel tips & price disclaimer
 * - Copy Itinerary, Print Travel Plan, and Generate Another Plan buttons
 */

import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  PlusCircle,
  Printer,
  Utensils,
} from 'lucide-react';
import type { TravelPlan, TravelPlanRequest } from '../types/travel';
import { formatINR, formatPlanAsText } from '../utils/formatters';

interface ItineraryViewProps {
  request: TravelPlanRequest;
  plan: TravelPlan;
  onGenerateAnother: () => void;
}

export function ItineraryView({
  request,
  plan,
  onGenerateAnother,
}: ItineraryViewProps) {
  const [copied, setCopied] = useState(false);

  const { budgetBreakdown } = plan;
  const totalEstimated = budgetBreakdown.totalEstimated;
  const budgetDifference = request.budget - totalEstimated;
  const isWithinBudget = totalEstimated <= request.budget;

  // Compute safe percentages for the clean horizontal expense bar
  const safeTotal = totalEstimated > 0 ? totalEstimated : 1;
  const segments = [
    {
      label: 'Transportation',
      amount: budgetBreakdown.transportation,
      percent: (budgetBreakdown.transportation / safeTotal) * 100,
      colorClass: 'bg-[#0f4c4c]',
    },
    {
      label: 'Accommodation',
      amount: budgetBreakdown.accommodation,
      percent: (budgetBreakdown.accommodation / safeTotal) * 100,
      colorClass: 'bg-[#2b7a78]',
    },
    {
      label: 'Food',
      amount: budgetBreakdown.food,
      percent: (budgetBreakdown.food / safeTotal) * 100,
      colorClass: 'bg-[#5c9ead]',
    },
    {
      label: 'Sightseeing',
      amount: budgetBreakdown.sightseeing,
      percent: (budgetBreakdown.sightseeing / safeTotal) * 100,
      colorClass: 'bg-slate-400',
    },
  ];

  async function handleCopyItinerary() {
    const plainText = formatPlanAsText(request, plan);
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older browsers or restricted iframe clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = plainText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section
      id="itinerary-results"
      className="mx-auto max-w-5xl px-6 pb-16 print-container"
    >
      {/* Top Action Bar (hidden when printing) */}
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <p className="text-xs font-medium text-[#0f4c4c]">Generated Travel Plan</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Estimates are indicative only and are not live verified quotes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyItinerary}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy Itinerary
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Travel Plan
          </button>

          <button
            type="button"
            onClick={onGenerateAnother}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0f4c4c] px-4 py-2 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#0a3838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Generate Another Plan
          </button>
        </div>
      </div>

      {/* Main Itinerary Document */}
      <article className="space-y-12 rounded-xl border border-slate-200 bg-white p-6 sm:p-10 print:border-0 print:p-0 print:space-y-8">
        {/* Destination Overview */}
        <header className="border-b border-slate-200 pb-8 print-avoid-break">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
            <span>From {request.startingLocation}</span>
            <span aria-hidden="true">·</span>
            <span>
              {request.days} {request.days === 1 ? 'Day' : 'Days'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {request.travellers}{' '}
              {request.travellers === 1 ? 'Traveller' : 'Travellers'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{request.travelType}</span>
            <span aria-hidden="true">·</span>
            <span>{request.foodPreference} Food</span>
          </div>

          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {request.destination} Travel Itinerary
          </h2>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-700">
            {plan.destinationOverview}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-900">Getting there:</span>{' '}
            {plan.bestWayToReach}
          </p>
        </header>

        {/* Budget Breakdown & Sufficiency Assessment */}
        <section aria-labelledby="budget-heading" className="print-avoid-break">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3
                id="budget-heading"
                className="font-display text-2xl font-semibold text-slate-900"
              >
                Estimated Expense Breakdown
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Combined total for {request.travellers}{' '}
                {request.travellers === 1 ? 'traveller' : 'travellers'} over{' '}
                {request.days} {request.days === 1 ? 'day' : 'days'} (indicative INR).
              </p>
            </div>
            <p className="font-mono text-sm tabular-nums text-slate-600">
              Your Budget: <span className="font-semibold text-slate-900">{formatINR(request.budget)}</span>
            </p>
          </div>

          {/* Honest Budget Status Notice */}
          <div
            className={`mt-5 flex items-start gap-3 rounded-lg border px-4 py-3.5 text-sm ${
              isWithinBudget
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                : 'border-amber-300 bg-amber-50/80 text-amber-950'
            }`}
          >
            {isWithinBudget ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                aria-hidden="true"
              />
            )}
            <div>
              <p className="font-semibold">
                {isWithinBudget
                  ? `Within your budget — approx. ${formatINR(budgetDifference)} buffer remaining`
                  : `Budget alert — estimated cost exceeds your budget by approx. ${formatINR(Math.abs(budgetDifference))}`}
              </p>
              <p className="mt-1 leading-relaxed opacity-90">{plan.budgetExplanation}</p>
            </div>
          </div>

          {/* Clean proportional bar */}
          <div className="mt-6">
            <div
              className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
              role="img"
              aria-label="Expense distribution bar across transportation, accommodation, food, and sightseeing"
            >
              {segments.map((seg) => (
                <div
                  key={seg.label}
                  className={`${seg.colorClass} h-full transition-all`}
                  style={{ width: `${Math.max(seg.percent, seg.amount > 0 ? 2 : 0)}%` }}
                  title={`${seg.label}: ${formatINR(seg.amount)}`}
                />
              ))}
            </div>
          </div>

          {/* Clean Hairline Expense Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pr-4">Expense Category</th>
                  <th className="py-3 px-4 text-right">Share</th>
                  <th className="py-3 pl-4 text-right">Estimated Cost (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {segments.map((seg) => (
                  <tr key={seg.label}>
                    <td className="py-3 pr-4 text-slate-800">
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2.5 w-2.5 rounded-sm ${seg.colorClass}`}
                        />
                        {seg.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                      {Math.round(seg.percent)}%
                    </td>
                    <td className="py-3 pl-4 text-right font-mono font-medium tabular-nums text-slate-900">
                      {formatINR(seg.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-900 font-semibold text-slate-900">
                  <td className="py-3.5 pr-4">Total Estimated Trip Cost</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs font-medium text-slate-500">
                    {formatINR(totalEstimated / Math.max(request.travellers, 1))} / person
                  </td>
                  <td className="py-3.5 pl-4 text-right font-mono text-base tabular-nums">
                    {formatINR(totalEstimated)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {budgetBreakdown.notes && (
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Budget assumptions: {budgetBreakdown.notes}
            </p>
          )}
        </section>

        {/* Day-Wise Travel Itinerary */}
        <section aria-labelledby="itinerary-heading">
          <h3
            id="itinerary-heading"
            className="font-display text-2xl font-semibold text-slate-900"
          >
            Day-wise Travel Itinerary
          </h3>

          <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
            {plan.dayWiseItinerary.map((day) => (
              <div
                key={day.day}
                className="py-7 print-avoid-break"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h4 className="font-display text-xl font-semibold text-slate-900">
                    Day {day.day}: {day.title}
                  </h4>
                  <p className="font-mono text-xs tabular-nums text-slate-500">
                    Est. daily spend: <span className="font-medium text-slate-800">{formatINR(day.estimatedDayCost)}</span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0f4c4c]">Morning</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {day.morning}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#0f4c4c]">Afternoon</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {day.afternoon}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#0f4c4c]">Evening</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {day.evening}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Local travel tip:</span>{' '}
                  {day.localTransportTip}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Attractions & Local Food in balanced 2-column grid */}
        <div className="grid grid-cols-1 gap-10 border-t border-slate-200 pt-10 lg:grid-cols-2">
          {/* Popular Tourist Attractions */}
          <section aria-labelledby="attractions-heading" className="print-avoid-break">
            <h3
              id="attractions-heading"
              className="flex items-center gap-2 font-display text-2xl font-semibold text-slate-900"
            >
              <MapPin className="h-5 w-5 text-[#0f4c4c]" aria-hidden="true" />
              Popular Attractions
            </h3>
            <ul className="mt-5 divide-y divide-slate-100">
              {plan.popularAttractions.map((item) => (
                <li key={item.name} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <span className="font-mono text-xs tabular-nums text-slate-600">
                      {item.estimatedEntryCost}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Best time: {item.bestTimeToVisit}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* Local Food Recommendations */}
          <section aria-labelledby="food-heading" className="print-avoid-break">
            <h3
              id="food-heading"
              className="flex items-center gap-2 font-display text-2xl font-semibold text-slate-900"
            >
              <Utensils className="h-5 w-5 text-[#0f4c4c]" aria-hidden="true" />
              Local Food ({request.foodPreference})
            </h3>
            <ul className="mt-5 divide-y divide-slate-100">
              {plan.localFoodRecommendations.map((food) => (
                <li key={food.dishOrPlace} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-slate-900">{food.dishOrPlace}</p>
                    <span className="font-mono text-xs tabular-nums text-slate-600">
                      {food.estimatedCostPerPerson}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#0f4c4c]">{food.category}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {food.description}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Useful Travel Tips */}
        <section
          aria-labelledby="tips-heading"
          className="border-t border-slate-200 pt-10 print-avoid-break"
        >
          <h3
            id="tips-heading"
            className="font-display text-2xl font-semibold text-slate-900"
          >
            Useful Travel Tips
          </h3>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {plan.travelTips.map((tip, index) => (
              <li
                key={index}
                className="flex items-start gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700"
              >
                <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#0f4c4c]">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Indicative Pricing Disclaimer */}
        <footer className="border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500 print-avoid-break">
          <strong className="font-semibold text-slate-700">Price & Availability Note:</strong>{' '}
          {plan.disclaimer}
        </footer>
      </article>
    </section>
  );
}

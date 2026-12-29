/**
 * Formatting helpers for Indian Rupees (INR) currency display
 * and converting a generated itinerary into clean plain text for copying.
 */

import type { TravelPlan, TravelPlanRequest } from '../types/travel';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Formats a numeric amount into Indian Rupee grouping (e.g. ₹10,000) */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  return inrFormatter.format(Math.round(amount));
}

/** Converts the structured travel plan into clean readable text for clipboard copy */
export function formatPlanAsText(request: TravelPlanRequest, plan: TravelPlan): string {
  const lines: string[] = [];

  lines.push(`AI TRAVEL PLANNER AGENT — ${request.destination.toUpperCase()} ITINERARY`);
  lines.push(`From: ${request.startingLocation} | Days: ${request.days} | Travellers: ${request.travellers}`);
  lines.push(`Travel Type: ${request.travelType} | Food: ${request.foodPreference} | Budget: ${formatINR(request.budget)}`);
  lines.push('');

  lines.push('DESTINATION OVERVIEW');
  lines.push(plan.destinationOverview);
  lines.push(`Getting There: ${plan.bestWayToReach}`);
  lines.push('');

  lines.push('BUDGET ASSESSMENT');
  lines.push(`Status: ${plan.budgetSufficient ? 'Within Budget (Indicative)' : 'Budget May Be Tight / Insufficient'}`);
  lines.push(plan.budgetExplanation);
  lines.push('');

  lines.push('ESTIMATED EXPENSES (INR - Indicative Only)');
  lines.push(`- Transportation: ${formatINR(plan.budgetBreakdown.transportation)}`);
  lines.push(`- Accommodation:  ${formatINR(plan.budgetBreakdown.accommodation)}`);
  lines.push(`- Food:           ${formatINR(plan.budgetBreakdown.food)}`);
  lines.push(`- Sightseeing:    ${formatINR(plan.budgetBreakdown.sightseeing)}`);
  lines.push(`- Total Estimated: ${formatINR(plan.budgetBreakdown.totalEstimated)}`);
  if (plan.budgetBreakdown.notes) {
    lines.push(`Note: ${plan.budgetBreakdown.notes}`);
  }
  lines.push('');

  lines.push('DAY-WISE ITINERARY');
  for (const day of plan.dayWiseItinerary) {
    lines.push(`Day ${day.day}: ${day.title} (Est. ${formatINR(day.estimatedDayCost)})`);
    lines.push(`  Morning:   ${day.morning}`);
    lines.push(`  Afternoon: ${day.afternoon}`);
    lines.push(`  Evening:   ${day.evening}`);
    lines.push(`  Local Travel Tip: ${day.localTransportTip}`);
    lines.push('');
  }

  lines.push('POPULAR TOURIST ATTRACTIONS');
  for (const item of plan.popularAttractions) {
    lines.push(`- ${item.name} (${item.estimatedEntryCost}, Best time: ${item.bestTimeToVisit}): ${item.description}`);
  }
  lines.push('');

  lines.push('LOCAL FOOD RECOMMENDATIONS');
  for (const food of plan.localFoodRecommendations) {
    lines.push(`- ${food.dishOrPlace} [${food.category}] (${food.estimatedCostPerPerson}): ${food.description}`);
  }
  lines.push('');

  lines.push('USEFUL TRAVEL TIPS');
  for (const tip of plan.travelTips) {
    lines.push(`- ${tip}`);
  }
  lines.push('');

  lines.push(`Disclaimer: ${plan.disclaimer}`);

  return lines.join('\n');
}

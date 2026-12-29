/**
 * Shared TypeScript types for the AI Travel Planner Agent.
 * Keeping types in one file makes the data shape easy to read and reuse
 * across the input form, validation helper, API client, and itinerary view.
 */

export type TravelType = 'Family' | 'Friends' | 'Solo' | 'Adventure';

export type FoodPreference = 'Vegetarian' | 'Non-Vegetarian' | 'Any';

/** Data collected from the user's travel details form */
export interface TravelFormInput {
  destination: string;
  startingLocation: string;
  budget: string; // Stored as string in the input field, parsed to number for validation & API
  days: string;
  travellers: string;
  travelType: TravelType;
  foodPreference: FoodPreference;
}

/** Validated numeric payload sent to the backend /api/generate-plan endpoint */
export interface TravelPlanRequest {
  destination: string;
  startingLocation: string;
  budget: number;
  days: number;
  travellers: number;
  travelType: TravelType;
  foodPreference: FoodPreference;
}

/** Inline field-level validation error messages */
export interface ValidationErrors {
  destination?: string;
  startingLocation?: string;
  budget?: string;
  days?: string;
  travellers?: string;
}

/** Expense breakdown in Indian Rupees (INR) */
export interface BudgetBreakdown {
  transportation: number;
  accommodation: number;
  food: number;
  sightseeing: number;
  totalEstimated: number;
  notes: string;
}

/** Morning, afternoon, and evening plan for a single day */
export interface DayItinerary {
  day: number;
  title: string;
  morning: string;
  afternoon: string;
  evening: string;
  localTransportTip: string;
  estimatedDayCost: number;
}

export interface AttractionItem {
  name: string;
  description: string;
  estimatedEntryCost: string;
  bestTimeToVisit: string;
}

export interface FoodRecommendation {
  dishOrPlace: string;
  category: string;
  description: string;
  estimatedCostPerPerson: string;
}

/** Complete structured response returned by Google Gemini via our backend */
export interface TravelPlan {
  destinationOverview: string;
  bestWayToReach: string;
  budgetSufficient: boolean;
  budgetExplanation: string;
  budgetBreakdown: BudgetBreakdown;
  dayWiseItinerary: DayItinerary[];
  popularAttractions: AttractionItem[];
  localFoodRecommendations: FoodRecommendation[];
  travelTips: string[];
  disclaimer: string;
}

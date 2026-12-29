/**
 * Reusable validation logic for the Travel Details Form.
 * Returns a map of field names to readable error messages so users
 * immediately know what needs to be fixed before calling the Gemini API.
 */

import type { TravelFormInput, TravelPlanRequest, ValidationErrors } from '../types/travel';

export function validateTravelForm(form: TravelFormInput): {
  isValid: boolean;
  errors: ValidationErrors;
  payload?: TravelPlanRequest;
} {
  const errors: ValidationErrors = {};

  const destination = form.destination.trim();
  const startingLocation = form.startingLocation.trim();
  const budgetNumber = Number(form.budget);
  const daysNumber = Number(form.days);
  const travellersNumber = Number(form.travellers);

  // 1. Destination cannot be empty
  if (!destination) {
    errors.destination = 'Please enter a destination (for example, Ooty, Goa, or Jaipur).';
  } else if (destination.length < 2) {
    errors.destination = 'Destination name must be at least 2 characters long.';
  }

  // 2. Starting location cannot be empty
  if (!startingLocation) {
    errors.startingLocation = 'Please enter your starting city or location (for example, Chennai).';
  } else if (startingLocation.length < 2) {
    errors.startingLocation = 'Starting location must be at least 2 characters long.';
  }

  // 3. Budget must be a valid positive number
  if (!form.budget.trim()) {
    errors.budget = 'Please enter your total travel budget in Indian Rupees.';
  } else if (Number.isNaN(budgetNumber) || !Number.isFinite(budgetNumber) || budgetNumber <= 0) {
    errors.budget = 'Budget must be a valid positive number (for example, 10000).';
  } else if (budgetNumber < 500) {
    errors.budget = 'Please enter a realistic budget of at least ₹500.';
  } else if (budgetNumber > 10000000) {
    errors.budget = 'Please enter a budget below ₹1,00,00,000.';
  }

  // 4. Number of travel days must be at least 1
  if (!form.days.trim()) {
    errors.days = 'Please enter the number of travel days.';
  } else if (!Number.isInteger(daysNumber) || daysNumber < 1) {
    errors.days = 'Number of travel days must be a whole number of at least 1.';
  } else if (daysNumber > 30) {
    errors.days = 'Please plan up to 30 days at a time for detailed daily schedules.';
  }

  // 5. Number of travellers must be at least 1
  if (!form.travellers.trim()) {
    errors.travellers = 'Please enter the number of travellers.';
  } else if (!Number.isInteger(travellersNumber) || travellersNumber < 1) {
    errors.travellers = 'Number of travellers must be a whole number of at least 1.';
  } else if (travellersNumber > 50) {
    errors.travellers = 'Please enter between 1 and 50 travellers.';
  }

  const isValid = Object.keys(errors).length === 0;

  if (!isValid) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    payload: {
      destination,
      startingLocation,
      budget: Math.round(budgetNumber),
      days: daysNumber,
      travellers: travellersNumber,
      travelType: form.travelType,
      foodPreference: form.foodPreference,
    },
  };
}

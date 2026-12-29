/**
 * Sample input presets for quick college-project demonstrations.
 * NOTE: These are ONLY form input values — clicking a card fills the form
 * and users still click "Generate My Travel Plan" to call the real Gemini API.
 */

import type { TravelFormInput } from '../types/travel';

export interface SamplePreset {
  id: string;
  label: string;
  summary: string;
  image: string;
  imageAlt: string;
  formValues: TravelFormInput;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'ooty-budget',
    label: 'Ooty Hill Escape',
    summary: '3 days · 2 friends · Vegetarian · ₹10,000',
    image: '/src/assets/images/dest_ooty_hills_1798519437730.jpg',
    imageAlt: 'Misty terraced tea plantations in Ooty hills at sunrise',
    formValues: {
      destination: 'Ooty',
      startingLocation: 'Chennai',
      budget: '10000',
      days: '3',
      travellers: '2',
      travelType: 'Friends',
      foodPreference: 'Vegetarian',
    },
  },
  {
    id: 'goa-coastal',
    label: 'Goa Coastal Break',
    summary: '5 days · 2 friends · Any food · ₹20,000',
    image: '/src/assets/images/dest_goa_coast_1798519439119.jpg',
    imageAlt: 'Calm palm-fringed beach and wooden fishing boat in Goa',
    formValues: {
      destination: 'Goa',
      startingLocation: 'Chennai',
      budget: '20000',
      days: '5',
      travellers: '2',
      travelType: 'Friends',
      foodPreference: 'Any',
    },
  },
  {
    id: 'jaipur-family',
    label: 'Jaipur Heritage Trip',
    summary: '4 days · 4 family · Vegetarian · ₹35,000',
    image: '/src/assets/images/dest_jaipur_arch_1798519438075.jpg',
    imageAlt: 'Sandstone courtyard arches and shadows in Jaipur morning light',
    formValues: {
      destination: 'Jaipur',
      startingLocation: 'Delhi',
      budget: '35000',
      days: '4',
      travellers: '4',
      travelType: 'Family',
      foodPreference: 'Vegetarian',
    },
  },
];

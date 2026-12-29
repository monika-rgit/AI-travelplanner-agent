/**
 * Express Backend Server for AI Travel Planner Agent.
 *
 * Responsibilities:
 * 1. Exposes POST /api/generate-plan to call Google Gemini API securely on the server.
 * 2. Keeps GEMINI_API_KEY private in server environment variables (never exposed to browser).
 * 3. In development, mounts Vite middleware so both API routes and frontend run on port 3000.
 * 4. In production, serves the compiled static files from dist/.
 */

import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Exact system instruction defined for the AI Travel Planner Agent
const SYSTEM_INSTRUCTION =
  'You are a professional AI Travel Planner Agent. Your responsibility is to generate personalized, practical and budget-conscious travel itineraries. Understand the user\'s travel requirements and provide clear, organized and useful recommendations. Always use Indian Rupees for expense estimates. Do not claim that estimated prices or availability are live verified information.';

// Structured JSON Schema so Gemini always returns organized data the UI can render cleanly
const TRAVEL_PLAN_SCHEMA = {
  type: 'object',
  properties: {
    destinationOverview: {
      type: 'string',
      description: 'Concise 2-4 sentence overview of the destination, best season, and what suits this group.',
    },
    bestWayToReach: {
      type: 'string',
      description: 'Practical travel options from startingLocation to destination (train, bus, flight, road) with rough INR range.',
    },
    budgetSufficient: {
      type: 'boolean',
      description: 'True if the total estimated cost fits reasonably within the user budget, false if the budget is too tight or insufficient.',
    },
    budgetExplanation: {
      type: 'string',
      description: 'Honest explanation of whether the budget fits. If insufficient, explain the shortfall and practical ways to lower costs or what extra budget is needed.',
    },
    budgetBreakdown: {
      type: 'object',
      properties: {
        transportation: { type: 'number', description: 'Total estimated round-trip + local transportation cost in INR for all travellers combined.' },
        accommodation: { type: 'number', description: 'Total estimated stay cost in INR for all nights and all travellers combined.' },
        food: { type: 'number', description: 'Total estimated food & water cost in INR for all days and all travellers combined.' },
        sightseeing: { type: 'number', description: 'Total estimated entry tickets, local activities, and permits in INR for all travellers combined.' },
        totalEstimated: { type: 'number', description: 'Sum of transportation + accommodation + food + sightseeing in INR.' },
        notes: { type: 'string', description: 'Short note on budget assumptions (e.g., sleeper train, budget guesthouse, shared auto).' },
      },
      required: ['transportation', 'accommodation', 'food', 'sightseeing', 'totalEstimated', 'notes'],
    },
    dayWiseItinerary: {
      type: 'array',
      description: 'One entry per travel day matching the exact requested number of days.',
      items: {
        type: 'object',
        properties: {
          day: { type: 'integer', description: 'Day number starting at 1.' },
          title: { type: 'string', description: 'Short descriptive theme for the day.' },
          morning: { type: 'string', description: 'Morning activity schedule and practical guidance.' },
          afternoon: { type: 'string', description: 'Afternoon activity schedule and lunch tip.' },
          evening: { type: 'string', description: 'Evening activity schedule and dinner/relaxation tip.' },
          localTransportTip: { type: 'string', description: 'How to get around on this day affordably.' },
          estimatedDayCost: { type: 'number', description: 'Approximate spend for this day for all travellers combined in INR (food, local travel, tickets).' },
        },
        required: ['day', 'title', 'morning', 'afternoon', 'evening', 'localTransportTip', 'estimatedDayCost'],
      },
    },
    popularAttractions: {
      type: 'array',
      description: '4 to 6 popular tourist attractions in or near the destination.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          estimatedEntryCost: { type: 'string', description: 'Indicative entry fee in INR (e.g., Free, ₹50 per person, approx. ₹200).' },
          bestTimeToVisit: { type: 'string', description: 'e.g., Early morning, Sunset, Weekday afternoon.' },
        },
        required: ['name', 'description', 'estimatedEntryCost', 'bestTimeToVisit'],
      },
    },
    localFoodRecommendations: {
      type: 'array',
      description: '4 to 6 local food dishes or eateries strictly matching the user food preference.',
      items: {
        type: 'object',
        properties: {
          dishOrPlace: { type: 'string' },
          category: { type: 'string', description: 'e.g., Breakfast, Local Meal, Street Snack, Dessert, Cafe.' },
          description: { type: 'string' },
          estimatedCostPerPerson: { type: 'string', description: 'Indicative price range in INR (e.g., ₹100 - ₹200).' },
        },
        required: ['dishOrPlace', 'category', 'description', 'estimatedCostPerPerson'],
      },
    },
    travelTips: {
      type: 'array',
      description: '5 to 7 practical, destination-specific travel and packing tips.',
      items: { type: 'string' },
    },
    disclaimer: {
      type: 'string',
      description: 'Clear reminder that all prices, timings, and availability are indicative estimates and not live verified quotes.',
    },
  },
  required: [
    'destinationOverview',
    'bestWayToReach',
    'budgetSufficient',
    'budgetExplanation',
    'budgetBreakdown',
    'dayWiseItinerary',
    'popularAttractions',
    'localFoodRecommendations',
    'travelTips',
    'disclaimer',
  ],
};

// Allowed enum options for server-side input validation
const VALID_TRAVEL_TYPES = new Set(['Family', 'Friends', 'Solo', 'Adventure']);
const VALID_FOOD_PREFERENCES = new Set(['Vegetarian', 'Non-Vegetarian', 'Any']);

interface ValidatedPayload {
  destination: string;
  startingLocation: string;
  budget: number;
  days: number;
  travellers: number;
  travelType: string;
  foodPreference: string;
}

/** Validates incoming POST request body safely */
function parseAndValidateRequest(body: unknown): {
  error?: string;
  data?: ValidatedPayload;
} {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request body. Please submit the travel details form.' };
  }

  const record = body as Record<string, unknown>;
  const destination = typeof record.destination === 'string' ? record.destination.trim() : '';
  const startingLocation =
    typeof record.startingLocation === 'string' ? record.startingLocation.trim() : '';
  const budget = Number(record.budget);
  const days = Number(record.days);
  const travellers = Number(record.travellers);
  const travelType = typeof record.travelType === 'string' ? record.travelType : 'Friends';
  const foodPreference =
    typeof record.foodPreference === 'string' ? record.foodPreference : 'Any';

  if (destination.length < 2 || destination.length > 100) {
    return { error: 'Destination cannot be empty and must be between 2 and 100 characters.' };
  }
  if (startingLocation.length < 2 || startingLocation.length > 100) {
    return {
      error: 'Starting location cannot be empty and must be between 2 and 100 characters.',
    };
  }
  if (!Number.isFinite(budget) || budget < 500 || budget > 10000000) {
    return { error: 'Please provide a valid total travel budget between ₹500 and ₹1,00,00,000.' };
  }
  if (!Number.isInteger(days) || days < 1 || days > 30) {
    return { error: 'Number of travel days must be a whole number between 1 and 30.' };
  }
  if (!Number.isInteger(travellers) || travellers < 1 || travellers > 50) {
    return { error: 'Number of travellers must be a whole number between 1 and 50.' };
  }
  if (!VALID_TRAVEL_TYPES.has(travelType)) {
    return { error: 'Invalid travel type selected.' };
  }
  if (!VALID_FOOD_PREFERENCES.has(foodPreference)) {
    return { error: 'Invalid food preference selected.' };
  }

  return {
    data: {
      destination,
      startingLocation,
      budget: Math.round(budget),
      days,
      travellers,
      travelType,
      foodPreference,
    },
  };
}

/** Builds a clear, structured user prompt for Gemini */
function buildTravelPrompt(data: ValidatedPayload): string {
  const perPersonBudget = Math.round(data.budget / data.travellers);

  return `Create a practical, detailed, budget-conscious travel plan with these exact user requirements:

- Destination: ${data.destination}
- Starting Location: ${data.startingLocation}
- Total Travel Budget (for ALL travellers combined): ₹${data.budget.toLocaleString('en-IN')} (approx. ₹${perPersonBudget.toLocaleString('en-IN')} per person)
- Number of Travel Days: ${data.days}
- Number of Travellers: ${data.travellers}
- Travel Type: ${data.travelType}
- Food Preference: ${data.foodPreference}

Important planning rules:
1. Express every cost estimate in Indian Rupees (INR).
2. Ensure budgetBreakdown totals accurately: totalEstimated = transportation + accommodation + food + sightseeing.
3. Keep all estimates realistic for India and for ${data.travellers} traveller(s) combined for ${data.days} day(s).
4. Include realistic round-trip travel between ${data.startingLocation} and ${data.destination} in transportation expenses (e.g., trains, state buses, or budget flights depending on budget).
5. Try to fit inside ₹${data.budget.toLocaleString('en-IN')} wherever reasonably possible using practical budget choices (shared rooms, hostels, local buses, sleeper trains, affordable local meals).
6. If ₹${data.budget.toLocaleString('en-IN')} is genuinely insufficient even for a bare-bones trip, set budgetSufficient to false, show realistic minimum costs honestly, and explain the exact gap and money-saving alternatives in budgetExplanation.
7. Strictly respect the food preference (${data.foodPreference}). If Vegetarian, recommend only vegetarian dishes and vegetarian-friendly places.
8. Include exactly ${data.days} item(s) in dayWiseItinerary (Day 1 to Day ${data.days}), each with specific morning, afternoon, and evening activities.
9. Never claim prices, train/bus schedules, or hotel availability are live or guaranteed. Include a clear disclaimer.`;
}

/** Shared helper to map upstream Gemini SDK errors into readable client responses */
function classifyGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('invalid api key') || lower.includes('api key not valid')) {
    return {
      status: 403,
      message: 'The configured Gemini API key appears invalid. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Permission denied by the Gemini API. Please check your API key configuration in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('429')) {
    return {
      status: 429,
      message: 'The Gemini API rate limit or quota was exceeded. Please wait a moment and try again, or check your API key quota.',
    };
  }
  if (lower.includes('fetch failed') || lower.includes('network') || lower.includes('econnreset') || lower.includes('etimedout')) {
    return {
      status: 503,
      message: 'Network error while reaching Google Gemini API. Please check your connection and try again.',
    };
  }

  return {
    status: 500,
    message: 'Unable to generate your travel plan right now. Please try again in a few moments.',
  };
}

/** Helper to delay between retries on transient failures */
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Initializes the Google GenAI client on demand using the server-side environment variable */
function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Main AI Travel Plan generation endpoint
  app.post('/api/generate-plan', async (req: Request, res: Response) => {
    const validation = parseAndValidateRequest(req.body);
    if (!validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Please add a valid Gemini API key in Settings > Secrets.',
      });
      return;
    }

    const userPrompt = buildTravelPrompt(validation.data);
    const maxAttempts = 2;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction: SYSTEM_INSTRUCTION,
          input: userPrompt,
          store: false,
          generation_config: {
            thinking_level: 'minimal',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: TRAVEL_PLAN_SCHEMA,
          },
        });

        const outputText = interaction.output_text?.trim();
        if (!outputText) {
          throw new Error('Gemini returned an empty response.');
        }

        const parsedPlan = JSON.parse(outputText) as Record<string, unknown>;

        // Ensure totalEstimated stays arithmetically consistent with the 4 category values
        const breakdown = parsedPlan.budgetBreakdown as Record<string, unknown> | undefined;
        if (breakdown && typeof breakdown === 'object') {
          const transportation = Number(breakdown.transportation) || 0;
          const accommodation = Number(breakdown.accommodation) || 0;
          const food = Number(breakdown.food) || 0;
          const sightseeing = Number(breakdown.sightseeing) || 0;
          const computedTotal = Math.round(transportation + accommodation + food + sightseeing);

          breakdown.transportation = Math.round(transportation);
          breakdown.accommodation = Math.round(accommodation);
          breakdown.food = Math.round(food);
          breakdown.sightseeing = Math.round(sightseeing);
          breakdown.totalEstimated = computedTotal;
          parsedPlan.budgetSufficient = computedTotal <= validation.data.budget;
        }

        res.json({
          request: validation.data,
          plan: parsedPlan,
        });
        return;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        const isTransient =
          msg.includes('503') ||
          msg.includes('500') ||
          msg.includes('overloaded') ||
          msg.includes('econnreset') ||
          msg.includes('etimedout');

        if (attempt < maxAttempts && isTransient) {
          await wait(700 * attempt);
          continue;
        }
        break;
      }
    }

    console.error('Gemini travel plan generation failed:', lastError);
    const { status, message } = classifyGeminiError(lastError);
    res.status(status).json({ error: message });
  });

  // Mount Vite middleware in development; serve static dist/ in production
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Travel Planner Agent server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

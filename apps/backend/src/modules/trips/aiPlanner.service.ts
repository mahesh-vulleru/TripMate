import { z } from 'zod';
import { AppError } from '../../utils/AppError.js';
import {
  generatedItinerarySchema,
  type GeneratedItinerary,
  type GenerateTripPlanInput,
} from './trips.schema.js';

interface AIProviderConfig {
  apiKey?: string;
  baseUrl: string;
  model: string;
}

const completionResponseSchema = z.object({
  choices: z.array(
    z.object({
      message: z.object({
        content: z.string().nullable(),
      }),
    })
  ),
});

function getExpectedDates(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const date = new Date(`${startDate}T00:00:00.000Z`);
  const lastDate = new Date(`${endDate}T00:00:00.000Z`);

  while (date <= lastDate) {
    dates.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }

  return dates;
}

export async function generateItinerary(
  input: GenerateTripPlanInput,
  config: AIProviderConfig,
  fetcher: typeof fetch = fetch
): Promise<GeneratedItinerary> {
  if (!config.apiKey?.trim()) {
    throw new AppError(
      'AI Trip Planner is not configured. Add AI_API_KEY to apps/backend/.env and restart the API.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  let response: Response;
  try {
    response = await fetcher(`${config.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: config.model,
        temperature: 0.4,
        max_tokens: 3000,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Create a practical travel itinerary. Return only valid JSON with this shape: {"summary":"...","days":[{"date":"YYYY-MM-DD","title":"...","activities":["...","..."]}]}. Include exactly one day for every date provided, in date order. Include 2 to 6 activities per day. Tailor suggestions to the travelers, interests, pace, and budget. Do not claim real-time availability, opening hours, or prices; suggest that travelers verify details before booking.',
          },
          {
            role: 'user',
            content: JSON.stringify(input),
          },
        ],
      }),
    });
  } catch {
    throw new AppError('Could not reach the AI provider. Please try again.', 502, 'AI_UNAVAILABLE');
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        'The AI provider rejected the configured API key. Check AI_API_KEY in apps/backend/.env.',
        502,
        'AI_AUTH_FAILED'
      );
    }

    throw new AppError(
      `The AI provider could not generate a plan (HTTP ${response.status}). Please try again.`,
      502,
      'AI_PROVIDER_ERROR'
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AppError('The AI provider returned an unreadable response.', 502, 'AI_INVALID_RESPONSE');
  }

  const completion = completionResponseSchema.safeParse(payload);
  const content = completion.success ? completion.data.choices[0]?.message.content : null;
  if (!content) {
    throw new AppError('The AI provider returned an empty itinerary.', 502, 'AI_INVALID_RESPONSE');
  }

  let generated: unknown;
  try {
    generated = JSON.parse(content);
  } catch {
    throw new AppError('The AI provider returned invalid itinerary JSON.', 502, 'AI_INVALID_RESPONSE');
  }

  const itinerary = generatedItinerarySchema.safeParse(generated);
  if (!itinerary.success) {
    throw new AppError(
      'The AI provider returned an itinerary in an unexpected format. Please try again.',
      502,
      'AI_INVALID_RESPONSE'
    );
  }

  const expectedDates = getExpectedDates(input.startDate, input.endDate);
  const actualDates = itinerary.data.days.map((day) => day.date);
  if (
    actualDates.length !== expectedDates.length ||
    actualDates.some((date, index) => date !== expectedDates[index])
  ) {
    throw new AppError(
      'The AI provider returned dates that do not match your trip. Please try again.',
      502,
      'AI_INVALID_RESPONSE'
    );
  }

  return itinerary.data;
}

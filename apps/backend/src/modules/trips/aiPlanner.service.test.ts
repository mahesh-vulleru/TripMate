import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../utils/AppError.js';
import { generateItinerary } from './aiPlanner.service.js';
import type { GenerateTripPlanInput } from './trips.schema.js';

const request: GenerateTripPlanInput = {
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-11',
  interests: ['temples', 'local food'],
  pace: 'balanced',
  budget: 'moderate',
  travelers: 2,
};

const itinerary = {
  summary: 'A balanced two-day visit focused on temples and local food.',
  days: [
    {
      date: '2099-04-10',
      title: 'Historic Kyoto',
      activities: ['Visit a historic temple', 'Explore a nearby food market'],
    },
    {
      date: '2099-04-11',
      title: 'Riverside Kyoto',
      activities: ['Walk through a riverside district', 'Try a local noodle specialty'],
    },
  ],
};

const config = {
  apiKey: 'test-key',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
};

describe('AI itinerary service', () => {
  it('requires an API key and does not make an external request when unconfigured', async () => {
    const fetcher = vi.fn<typeof fetch>();

    await expect(generateItinerary(request, { ...config, apiKey: undefined }, fetcher)).rejects.toMatchObject<
      Partial<AppError>
    >({
      statusCode: 503,
      code: 'AI_NOT_CONFIGURED',
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('requests a structured itinerary and checks its dates against the trip range', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(itinerary) } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const result = await generateItinerary(request, config, fetcher);

    expect(result).toEqual(itinerary);
    expect(fetcher).toHaveBeenCalledWith(
      'https://api.openai.com/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-key' }),
      })
    );
  });

  it('rejects malformed or date-mismatched provider output', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  ...itinerary,
                  days: itinerary.days.map((day) => ({ ...day, date: '2099-04-12' })),
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await expect(generateItinerary(request, config, fetcher)).rejects.toMatchObject({
      statusCode: 502,
      code: 'AI_INVALID_RESPONSE',
    });
  });
});

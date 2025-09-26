'use server';
/**
 * @fileOverview Predicts the arrival time of a bus based on real-time location and historical traffic data.
 *
 * - predictBusArrivalTime - A function that predicts bus arrival time.
 * - PredictBusArrivalTimeInput - The input type for the predictBusArrivalTime function.
 * - PredictBusArrivalTimeOutput - The return type for the predictBusArrivalTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictBusArrivalTimeInputSchema = z.object({
  busId: z.string().describe('The ID of the bus to track.'),
  stopId: z.string().describe('The ID of the bus stop.'),
  currentLocation: z.object({
    latitude: z.number().describe('The current latitude of the bus.'),
    longitude: z.number().describe('The current longitude of the bus.'),
  }).describe('The current location of the bus.'),
  historicalTrafficData: z.string().optional().describe('Historical traffic data for the route (optional).'),
});
export type PredictBusArrivalTimeInput = z.infer<typeof PredictBusArrivalTimeInputSchema>;

const PredictBusArrivalTimeOutputSchema = z.object({
  predictedArrivalTime: z.string().describe('The predicted arrival time of the bus at the stop (ISO 8601 timestamp).'),
  confidence: z.number().describe('A confidence score (0-1) for the prediction.'),
});
export type PredictBusArrivalTimeOutput = z.infer<typeof PredictBusArrivalTimeOutputSchema>;

export async function predictBusArrivalTime(input: PredictBusArrivalTimeInput): Promise<PredictBusArrivalTimeOutput> {
  return predictBusArrivalTimeFlow(input);
}

const predictBusArrivalTimePrompt = ai.definePrompt({
  name: 'predictBusArrivalTimePrompt',
  input: {schema: PredictBusArrivalTimeInputSchema},
  output: {schema: PredictBusArrivalTimeOutputSchema},
  prompt: `You are a transportation expert specializing in predicting bus arrival times.

  Given the following information, predict the arrival time of the bus at the specified stop.

  Bus ID: {{{busId}}}
  Stop ID: {{{stopId}}}
  Current Location: Latitude: {{{currentLocation.latitude}}}, Longitude: {{{currentLocation.longitude}}}
  Historical Traffic Data: {{{historicalTrafficData}}}

  Consider real-time location data and historical traffic patterns to make the most accurate prediction possible.

  Return the predicted arrival time in ISO 8601 timestamp format (e.g., 2024-07-22T10:30:00Z).
  Also, provide a confidence score (0-1) for your prediction, reflecting the certainty of the prediction based on the available data.
  `,
});

const predictBusArrivalTimeFlow = ai.defineFlow(
  {
    name: 'predictBusArrivalTimeFlow',
    inputSchema: PredictBusArrivalTimeInputSchema,
    outputSchema: PredictBusArrivalTimeOutputSchema,
  },
  async input => {
    const {output} = await predictBusArrivalTimePrompt(input);
    return output!;
  }
);

'use server';
/**
 * @fileOverview Generates a fare suggestion for auto/share auto trips based on location, time, and distance.
 *
 * - fareSuggestionBasedOnLocationAndTime - A function that returns a fare suggestion.
 * - FareSuggestionInput - The input type for the fareSuggestionBasedOnLocationAndTime function.
 * - FareSuggestionOutput - The return type for the fareSuggestionBasedOnLocationAndTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FareSuggestionInputSchema = z.object({
  startLocation: z
    .string()
    .describe('The starting location of the trip.'),
  endLocation: z
    .string()
    .describe('The destination location of the trip.'),
  currentTime: z.string().describe('The current time of day (e.g., 14:30).'),
  distanceInKilometers: z
    .number()
    .describe('The distance of the trip in kilometers.'),
});
export type FareSuggestionInput = z.infer<typeof FareSuggestionInputSchema>;

const FareSuggestionOutputSchema = z.object({
  suggestedFare: z
    .number()
    .describe('The suggested fare for the trip in INR.'),
  fareDetails: z
    .string()
    .describe('A breakdown of how the fare was calculated.'),
});
export type FareSuggestionOutput = z.infer<typeof FareSuggestionOutputSchema>;

export async function fareSuggestionBasedOnLocationAndTime(
  input: FareSuggestionInput
): Promise<FareSuggestionOutput> {
  return fareSuggestionFlow(input);
}

const fareSuggestionPrompt = ai.definePrompt({
  name: 'fareSuggestionPrompt',
  input: {schema: FareSuggestionInputSchema},
  output: {schema: FareSuggestionOutputSchema},
  prompt: `You are a fare estimation expert for auto and share auto rickshaws in Madurai.

  Based on the following information, estimate a reasonable fare for the trip.

  Start Location: {{{startLocation}}}
  End Location: {{{endLocation}}}
  Current Time: {{{currentTime}}}
  Distance: {{{distanceInKilometers}}} kilometers

  Consider the following factors when estimating the fare:
  *   Base fare for auto rickshaws in Madurai (e.g., INR 25 for the first 1.8 km).
  *   Additional charges per kilometer (e.g., INR 12 per km after 1.8 km).
  *   Potential surge pricing during peak hours (e.g., 8:00-10:00 and 17:00-19:00).
  *   Surcharges for night travel (e.g., between 22:00 and 6:00).
  *   Any government-regulated fare guidelines for auto rickshaws in Madurai.

  Provide a suggestedFare, in INR, and a fareDetails explaining the estimation.
  `,
});

const fareSuggestionFlow = ai.defineFlow(
  {
    name: 'fareSuggestionFlow',
    inputSchema: FareSuggestionInputSchema,
    outputSchema: FareSuggestionOutputSchema,
  },
  async input => {
    const {output} = await fareSuggestionPrompt(input);
    return output!;
  }
);


'use server';

import { z } from 'zod';
import { fareSuggestionBasedOnLocationAndTime } from '@/ai/flows/fare-suggestion-location-time';
import { predictBusArrivalTime } from '@/ai/flows/predict-bus-arrival-time';
import type { FareSuggestionOutput, PredictBusArrivalTimeOutput } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';

const TripPlanSchema = z.object({
  startLocation: z.string().min(3, { message: 'Start location must be at least 3 characters.' }),
  endLocation: z.string().min(3, { message: 'End location must be at least 3 characters.' }),
});

const BusTrackSchema = z.object({
  busId: z.string().min(1, { message: 'Bus ID is required.' }),
  stopId: z.string().min(1, { message: 'Stop ID is required.' }),
});

const AutoBookSchema = z.object({
  startLocation: z.string().min(3, { message: 'Start location must be at least 3 characters.' }),
  endLocation: z.string().min(3, { message: 'End location must be at least 3 characters.' }),
  distance: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: 'Please enter a valid positive distance.',
  }),
});

export type TripPlanState = {
  message?: string;
  trip?: {
    legs: {
      mode: 'Bus' | 'Auto';
      from: string;
      to: string;
      duration: string;
      fare: number;
      details: string;
    }[];
    totalFare: number;
    totalDuration: string;
  };
  errors?: {
    startLocation?: string[];
    endLocation?: string[];
  };
  formKey?: number;
};

export type BusTrackState = {
  message?: string;
  prediction?: PredictBusArrivalTimeOutput;
  errors?: {
    busId?: string[];
    stopId?: string[];
  };
  formKey?: number;
};

export type AutoBookState = {
  message?: string;
  suggestion?: FareSuggestionOutput;
  errors?: {
    startLocation?: string[];
    endLocation?: string[];
    distance?: string[];
  };
  formKey?: number;
};

export async function planTrip(prevState: TripPlanState, formData: FormData): Promise<TripPlanState> {
  noStore();
  const validatedFields = TripPlanSchema.safeParse({
    startLocation: formData.get('startLocation'),
    endLocation: formData.get('endLocation'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid fields provided.',
      errors: validatedFields.error.flatten().fieldErrors,
      formKey: prevState.formKey,
    };
  }
  
  try {
    const autoFareSuggestion = await fareSuggestionBasedOnLocationAndTime({
      startLocation: 'Periyar Bus Stand',
      endLocation: validatedFields.data.endLocation,
      currentTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      distanceInKilometers: 1.5,
    });

    return {
      message: 'Trip plan generated successfully.',
      trip: {
        legs: [
          {
            mode: 'Bus',
            from: validatedFields.data.startLocation,
            to: 'Periyar Bus Stand',
            duration: '25 mins',
            fare: 10,
            details: 'Standard TNSTC city bus fare.',
          },
          {
            mode: 'Auto',
            from: 'Periyar Bus Stand',
            to: validatedFields.data.endLocation,
            duration: '10 mins',
            fare: autoFareSuggestion.suggestedFare,
            details: autoFareSuggestion.fareDetails,
          },
        ],
        totalFare: 10 + autoFareSuggestion.suggestedFare,
        totalDuration: '35 mins',
      },
      formKey: (prevState.formKey ?? 0) + 1,
    };
  } catch (e) {
    return { message: 'An error occurred during trip planning.', formKey: prevState.formKey }
  }
}

export async function trackBus(prevState: BusTrackState, formData: FormData): Promise<BusTrackState> {
    noStore();
    const validatedFields = BusTrackSchema.safeParse({
        busId: formData.get('busId'),
        stopId: formData.get('stopId'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid fields provided.',
            errors: validatedFields.error.flatten().fieldErrors,
            formKey: prevState.formKey,
        };
    }

    try {
        const prediction = await predictBusArrivalTime({
            busId: validatedFields.data.busId,
            stopId: validatedFields.data.stopId,
            currentLocation: { latitude: 9.9197, longitude: 78.1194 },
            historicalTrafficData: 'moderate rush hour traffic',
        });
        return { message: 'Prediction successful.', prediction, formKey: (prevState.formKey ?? 0) + 1 };
    } catch (error) {
        return { message: 'Prediction failed. Please check the details and try again.', formKey: prevState.formKey };
    }
}

export async function bookAuto(prevState: AutoBookState, formData: FormData): Promise<AutoBookState> {
    noStore();
    const validatedFields = AutoBookSchema.safeParse({
        startLocation: formData.get('startLocation'),
        endLocation: formData.get('endLocation'),
        distance: formData.get('distance'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid fields provided.',
            errors: validatedFields.error.flatten().fieldErrors,
            formKey: prevState.formKey,
        };
    }
    
    const distanceInKm = parseFloat(validatedFields.data.distance);

    try {
        const suggestion = await fareSuggestionBasedOnLocationAndTime({
            startLocation: validatedFields.data.startLocation,
            endLocation: validatedFields.data.endLocation,
            currentTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
            distanceInKilometers: distanceInKm,
        });
        return { message: 'Fare suggestion successful.', suggestion, formKey: (prevState.formKey ?? 0) + 1 };
    } catch (error) {
        return { message: 'Fare suggestion failed. Please try again.', formKey: prevState.formKey };
    }
}

export type PredictBusArrivalTimeOutput = {
  predictedArrivalTime: string;
  confidence: number;
};

export type FareSuggestionOutput = {
  suggestedFare: number;
  fareDetails: string;
};

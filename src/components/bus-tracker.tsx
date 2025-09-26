
'use client';

import { useEffect, useRef } from 'react';
import { useFormState } from 'react-dom';
import { useToast } from '@/hooks/use-toast';
import { trackBus, type BusTrackState } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/submit-button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, BusFront, BarChart, CheckCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const initialState: BusTrackState = {
  message: '',
  errors: {},
  formKey: 0,
};

export function BusTracker() {
  const { toast } = useToast();
  const [state, dispatch] = useFormState(trackBus, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message && !state.errors && !state.prediction) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
    if (state.prediction) {
      formRef.current?.reset();
    }
  }, [state, toast]);

  const formatArrivalTime = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return 'Invalid Time';
    }
  };

  return (
    <div className="space-y-6">
      <form ref={formRef} action={dispatch} key={state.formKey} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="busId">Bus ID / Number</Label>
          <Input id="busId" name="busId" placeholder="e.g., 72B" />
          {state.errors?.busId && <p className="text-sm font-medium text-destructive">{state.errors.busId[0]}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="stopId">Stop ID / Name</Label>
          <Input id="stopId" name="stopId" placeholder="e.g., Periyar Bus Stand" />
          {state.errors?.stopId && <p className="text-sm font-medium text-destructive">{state.errors.stopId[0]}</p>}
        </div>
        <SubmitButton className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
          <Clock className="mr-2 h-4 w-4" /> Get P-ETA
        </SubmitButton>
      </form>

      {state.prediction && (
        <Card className="animate-in fade-in-50">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <Badge variant="secondary" className="mb-2">Live Prediction</Badge>
                <CardTitle className="text-primary text-4xl font-bold">{formatArrivalTime(state.prediction.predictedArrivalTime)}</CardTitle>
                <CardDescription>Predicted Time of Arrival (P-ETA)</CardDescription>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-muted-foreground flex items-center"><BarChart className="mr-2 h-4 w-4"/>Confidence</span>
                <span className="font-bold">{Math.round(state.prediction.confidence * 100)}%</span>
              </div>
              <Progress value={state.prediction.confidence * 100} className="h-2" />
            </div>
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted-foreground italic">
              Prediction based on real-time location and historical traffic data.
            </p>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}

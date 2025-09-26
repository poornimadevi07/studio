
'use client';

import { useEffect, useRef } from 'react';
import { useFormState } from 'react-dom';
import { useToast } from '@/hooks/use-toast';
import { bookAuto, type AutoBookState } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/submit-button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from './ui/button';
import { IndianRupee, MapPin, Route, CheckCircle } from 'lucide-react';
import { Badge } from './ui/badge';

const initialState: AutoBookState = {
  message: '',
  errors: {},
  formKey: 0,
};

export function AutoBooker() {
  const { toast } = useToast();
  const [state, dispatch] = useFormState(bookAuto, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message && !state.errors && !state.suggestion) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
    if(state.suggestion) {
      formRef.current?.reset();
    }
  }, [state, toast]);

  return (
    <div className="space-y-6">
      <form ref={formRef} action={dispatch} key={state.formKey} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="startLocation-auto">From</Label>
            <Input id="startLocation-auto" name="startLocation" placeholder="e.g., Railway Station" />
            {state.errors?.startLocation && <p className="text-sm font-medium text-destructive">{state.errors.startLocation[0]}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="endLocation-auto">To</Label>
            <Input id="endLocation-auto" name="endLocation" placeholder="e.g., Meenakshi Temple" />
             {state.errors?.endLocation && <p className="text-sm font-medium text-destructive">{state.errors.endLocation[0]}</p>}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="distance-auto">Distance (in km)</Label>
          <Input id="distance-auto" name="distance" placeholder="e.g., 2.5" type="number" step="0.1" />
           {state.errors?.distance && <p className="text-sm font-medium text-destructive">{state.errors.distance[0]}</p>}
        </div>
        <SubmitButton className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
          <IndianRupee className="mr-2 h-4 w-4" /> Get Fare Suggestion
        </SubmitButton>
      </form>

      {state.suggestion && (
        <Card className="animate-in fade-in-50">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <Badge variant="secondary" className="mb-2">Fare Suggestion</Badge>
                <CardTitle className="flex items-center text-primary">
                  <IndianRupee className="mr-2 h-6 w-6" />
                  <span className="text-4xl font-bold">{state.suggestion.suggestedFare.toFixed(2)}</span>
                </CardTitle>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <h4 className="font-semibold text-sm">Fare Calculation Details</h4>
              <p className="text-sm text-muted-foreground">
                {state.suggestion.fareDetails}
              </p>
            </div>
             <p className="text-xs text-muted-foreground italic">
              This is a suggested fare based on regulated guidelines to promote transparency.
            </p>
          </CardContent>
          <CardFooter className="grid grid-cols-2 gap-4">
            <Button className="w-full" variant="outline">
              <Route className="mr-2 h-4 w-4" /> Request Stop
            </Button>
            <Button className="w-full">
              <MapPin className="mr-2 h-4 w-4" /> Book Now
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}

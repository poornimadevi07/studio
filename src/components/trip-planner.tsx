
'use client';

import { useEffect, useRef } from 'react';
import { useFormState } from 'react-dom';
import { useToast } from '@/hooks/use-toast';
import { planTrip, type TripPlanState } from '@/lib/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/submit-button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Rating } from '@/components/rating';
import { Bus, Car, ArrowRight, Clock, IndianRupee, MapPin } from 'lucide-react';

const initialState: TripPlanState = {
  message: '',
  errors: {},
  formKey: 0,
};

function LegIcon({ mode }: { mode: 'Bus' | 'Auto' }) {
  if (mode === 'Bus') {
    return <Bus className="h-6 w-6 text-primary" />;
  }
  return <Car className="h-6 w-6 text-primary" />;
}

export function TripPlanner() {
  const { toast } = useToast();
  const [state, dispatch] = useFormState(planTrip, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.message && !state.errors && !state.trip) {
      toast({
        title: 'Error',
        description: state.message,
        variant: 'destructive',
      });
    }
    if (state.trip) {
      formRef.current?.reset();
    }
  }, [state, toast]);

  return (
    <div className="space-y-6">
      <form ref={formRef} action={dispatch} key={state.formKey} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="startLocation-plan">From</Label>
          <Input id="startLocation-plan" name="startLocation" placeholder="e.g., Home" defaultValue="Goripalayam" />
          {state.errors?.startLocation && <p className="text-sm font-medium text-destructive">{state.errors.startLocation[0]}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endLocation-plan">To</Label>
          <Input id="endLocation-plan" name="endLocation" placeholder="e.g., Meenakshi Temple" defaultValue="Meenakshi Temple" />
          {state.errors?.endLocation && <p className="text-sm font-medium text-destructive">{state.errors.endLocation[0]}</p>}
        </div>
        <SubmitButton className="w-full">
          <MapPin className="mr-2 h-4 w-4" /> Plan My Trip
        </SubmitButton>
      </form>

      {state.trip && (
        <Card className="animate-in fade-in-50">
          <CardHeader>
            <CardTitle>Your Trip Plan</CardTitle>
            <CardDescription>A multi-modal journey suggestion.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {state.trip.legs.map((leg, index) => (
              <div key={index}>
                <div className="flex items-center gap-4">
                  <LegIcon mode={leg.mode} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <span>{leg.from}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      <span>{leg.to}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center"><Clock className="mr-1 h-3 w-3" />{leg.duration}</span>
                      <span className="flex items-center"><IndianRupee className="mr-1 h-3 w-3" />{leg.fare.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                 <div className="pl-10 mt-2">
                    <p className="text-xs text-muted-foreground italic">{leg.details}</p>
                    <div className="mt-2">
                        <p className="text-xs font-medium mb-1">Rate this service</p>
                        <Rating size={14} />
                    </div>
                </div>
                {index < state.trip.legs.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </CardContent>
          <CardFooter className="flex justify-between items-center bg-muted/50 p-4 rounded-b-lg">
            <div className="font-bold">Total</div>
            <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center font-medium"><Clock className="mr-1 h-4 w-4" />{state.trip.totalDuration}</span>
                <span className="flex items-center font-bold text-primary"><IndianRupee className="mr-1 h-4 w-4" />{state.trip.totalFare.toFixed(2)}</span>
            </div>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}

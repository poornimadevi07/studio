import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TripPlanner } from '@/components/trip-planner';
import { BusTracker } from '@/components/bus-tracker';
import { AutoBooker } from '@/components/auto-booker';
import { Bus, Car, MapPin } from 'lucide-react';

export default function Home() {
  const bgImage = PlaceHolderImages.find(img => img.id === 'madurai-background');

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 md:p-8 overflow-hidden">
      {bgImage && (
        <Image
          src={bgImage.imageUrl}
          alt={bgImage.description}
          data-ai-hint={bgImage.imageHint}
          fill
          className="-z-10 object-cover brightness-[.3]"
          priority
        />
      )}

      <header className="absolute top-6 left-6 md:top-8 md:left-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground font-headline tracking-tight">
          Meenaxi Mobility
        </h1>
      </header>

      <Card className="w-full max-w-2xl bg-card/80 backdrop-blur-sm border-border/50 shadow-2xl animate-in fade-in zoom-in-95">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline">Your Gateway to Madurai</CardTitle>
          <CardDescription>Plan, Track, and Ride with Ease</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="plan" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-muted/50">
              <TabsTrigger value="plan">
                <MapPin className="mr-2 h-4 w-4"/> Plan Trip
              </TabsTrigger>
              <TabsTrigger value="track">
                <Bus className="mr-2 h-4 w-4"/> Track Bus
              </TabsTrigger>
              <TabsTrigger value="book">
                <Car className="mr-2 h-4 w-4"/> Book Auto
              </TabsTrigger>
            </TabsList>
            <TabsContent value="plan" className="mt-6">
              <TripPlanner />
            </TabsContent>
            <TabsContent value="track" className="mt-6">
              <BusTracker />
            </TabsContent>
            <TabsContent value="book" className="mt-6">
              <AutoBooker />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      <footer className="absolute bottom-4 text-center text-xs text-primary-foreground/40">
        <p>&copy; {new Date().getFullYear()} Meenaxi Mobility. All rights reserved.</p>
      </footer>
    </main>
  );
}

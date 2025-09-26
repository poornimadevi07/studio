
'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

type RatingProps = {
  count?: number;
  initialRating?: number;
  onRate?: (rating: number) => void;
  size?: number;
  className?: string;
  isReadOnly?: boolean;
};

export function Rating({ count = 5, initialRating = 0, onRate, size = 16, className, isReadOnly = false }: RatingProps) {
  const [rating, setRating] = useState(initialRating);
  const [hoverRating, setHoverRating] = useState(0);

  const handleRate = (rate: number) => {
    if (isReadOnly) return;
    setRating(rate);
    onRate?.(rate);
  };

  const handleMouseEnter = (rate: number) => {
    if (isReadOnly) return;
    setHoverRating(rate);
  };

  const handleMouseLeave = () => {
    if (isReadOnly) return;
    setHoverRating(0);
  };

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {[...Array(count)].map((_, i) => {
        const ratingValue = i + 1;
        return (
          <button
            key={i}
            type="button"
            onClick={() => handleRate(ratingValue)}
            onMouseEnter={() => handleMouseEnter(ratingValue)}
            onMouseLeave={handleMouseLeave}
            className={cn(
              'focus:outline-none transition-transform duration-150',
              !isReadOnly && 'cursor-pointer hover:scale-125'
            )}
            aria-label={`Rate ${ratingValue} out of ${count}`}
            disabled={isReadOnly}
          >
            <Star
              style={{ width: size, height: size }}
              className={cn(
                'transition-colors',
                ratingValue <= (hoverRating || rating) ? 'text-primary fill-primary' : 'text-muted-foreground/30'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

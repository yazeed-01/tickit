import { Star } from 'lucide-react';
import { cn } from '../lib/utils';

export function StarRating({
  rating,
  size = 16,
  onChange,
  readOnly = false,
}: {
  rating: number;
  size?: number;
  onChange?: (n: number) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= rating;
        return (
          <button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(i)}
            className={cn(!readOnly && 'hover:scale-110 transition', readOnly && 'cursor-default')}
            aria-label={`${i} stars`}
          >
            <Star
              width={size}
              height={size}
              className={cn(filled ? 'text-amber-500 fill-amber-500' : 'text-ink-300')}
            />
          </button>
        );
      })}
    </div>
  );
}

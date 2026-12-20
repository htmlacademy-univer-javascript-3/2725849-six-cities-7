import { MAX_RATING } from './const';

export function getRatingWidth(rating: number): string {
  return `${(Math.round(rating) / MAX_RATING) * 100}%`;
}

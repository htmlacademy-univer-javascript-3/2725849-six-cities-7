import { MAX_RATING } from './const';

export function getRatingWidth(rating: number): string {
  return `${(rating / MAX_RATING) * 100}%`;
}

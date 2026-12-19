import type { UserProfile } from './user';

export type Review = {
  id: string;
  date: string;
  user: UserProfile;
  comment: string;
  rating: number;
};

export type NewReview = Pick<Review, 'comment' | 'rating'>;

import type { Offer, OfferDetails } from '../types/offer';
import type { Review } from '../types/review';
import type { AuthUser } from '../types/user';

const parisLocation = { latitude: 48.85661, longitude: 2.351499, zoom: 12 };

export const testUser: AuthUser = {
  email: 'visitor@example.com',
  name: 'Test Visitor',
  isPro: true,
  avatarUrl: 'img/avatar-max.jpg',
};

export function makeOffer(overrides: Partial<Offer> = {}): Offer {
  return {
    id: 'paris-room',
    title: 'Quiet Paris room',
    type: 'room',
    city: { name: 'Paris', location: parisLocation },
    location: parisLocation,
    price: 85,
    rating: 4.5,
    isPremium: false,
    isFavorite: false,
    previewImage: 'img/room.jpg',
    ...overrides,
  };
}

export function makeDetails(overrides: Partial<OfferDetails> = {}): OfferDetails {
  const { previewImage, ...offer } = makeOffer();

  return {
    ...offer,
    description: 'A quiet room near the center.',
    images: [previewImage],
    bedrooms: 1,
    maxAdults: 2,
    goods: ['Wi-Fi'],
    host: testUser,
    ...overrides,
  };
}

export function makeReview(overrides: Partial<Review> = {}): Review {
  return {
    id: 'review-1',
    comment: 'A comfortable stay with a very helpful host.',
    date: '2026-01-18T12:00:00.000Z',
    rating: 4,
    user: testUser,
    ...overrides,
  };
}

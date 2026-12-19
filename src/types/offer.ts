import type { City } from '../const';
import type { UserProfile } from './user';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

type Location = Coordinates & {
  zoom: number;
};

export type Offer = {
  id: string;
  title: string;
  type: 'apartment' | 'room' | 'house' | 'hotel';
  city: {
    name: City;
    location: Location;
  };
  location: Location;
  price: number;
  rating: number;
  isPremium: boolean;
  isFavorite: boolean;
  previewImage: string;
};

export type OfferDetails = Omit<Offer, 'previewImage'> & {
  images: string[];
  bedrooms: number;
  maxAdults: number;
  goods: string[];
  description: string;
  host: UserProfile;
};

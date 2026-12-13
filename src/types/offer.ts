export type Offer = {
  id: string;
  title: string;
  type: 'Apartment' | 'Room' | 'House' | 'Hotel';
  city: string;
  price: number;
  rating: number;
  isPremium: boolean;
  isFavorite: boolean;
  previewImage: string;
  images: string[];
  bedrooms: number;
  maxAdults: number;
  amenities: string[];
  description: string;
  host: {
    name: string;
    avatar: string;
    isPro: boolean;
  };
};

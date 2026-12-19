import { createSelector } from '@reduxjs/toolkit';
import type { City } from '../const';
import type { Offer } from '../types/offer';
import type { RootState } from './index';

export const selectCity = (state: RootState) => state.offers.city;
export const selectOffers = (state: RootState) => state.offers.offers;
export const selectOffersStatus = (state: RootState) => state.offers.offersStatus;
export const selectAuthorizationStatus = (state: RootState) => state.user.authorizationStatus;
export const selectUser = (state: RootState) => state.user.user;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city)
);

export const selectFavoriteOffers = (state: RootState) => state.favorites.offers;
export const selectFavoritesStatus = (state: RootState) => state.favorites.status;

export const selectFavoriteIds = createSelector(
  [selectFavoriteOffers],
  (offers) => new Set(offers.map((offer) => offer.id))
);

export const selectFavoriteCount = (state: RootState) => selectFavoriteOffers(state).length;

export const selectFavoriteGroups = createSelector([selectFavoriteOffers], (offers) => {
  const groups = new Map<City, Offer[]>();

  for (const offer of offers) {
    const city = offer.city.name;
    const cityOffers = groups.get(city) ?? [];
    cityOffers.push(offer);
    groups.set(city, cityOffers);
  }

  return Array.from(groups, ([city, cityOffers]) => ({ city, offers: cityOffers }));
});

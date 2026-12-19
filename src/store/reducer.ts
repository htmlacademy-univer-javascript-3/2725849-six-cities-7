import { createReducer } from '@reduxjs/toolkit';
import type { City } from '../const';
import type { Offer } from '../types/offer';
import { changeCity, loadOffers } from './action';

type OffersState = {
  city: City;
  offers: Offer[];
};

const initialState: OffersState = {
  city: 'Paris',
  offers: [],
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
    });
});

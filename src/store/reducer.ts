import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus, RequestStatus } from '../const';
import type { City } from '../const';
import type { Offer } from '../types/offer';
import type { AuthUser } from '../types/user';
import { changeCity, setAuthorizationStatus } from './action';
import { fetchOffers } from './api-actions';

type OffersState = {
  city: City;
  offers: Offer[];
  offersStatus: RequestStatus;
  offersRequestId: string | null;
  authorizationStatus: AuthorizationStatus;
  user: AuthUser | null;
};

const initialState: OffersState = {
  city: 'Paris',
  offers: [],
  offersStatus: RequestStatus.Idle,
  offersRequestId: null,
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(setAuthorizationStatus, (state, { payload }) => {
      state.authorizationStatus = payload.authorizationStatus;
      state.user = payload.user;
    })
    .addCase(fetchOffers.pending, (state, action) => {
      state.offersStatus = RequestStatus.Loading;
      state.offersRequestId = action.meta.requestId;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      if (state.offersRequestId === action.meta.requestId) {
        state.offers = action.payload;
        state.offersStatus = RequestStatus.Success;
        state.offersRequestId = null;
      }
    })
    .addCase(fetchOffers.rejected, (state, action) => {
      if (state.offersRequestId === action.meta.requestId) {
        state.offersStatus = RequestStatus.Error;
        state.offersRequestId = null;
      }
    });
});

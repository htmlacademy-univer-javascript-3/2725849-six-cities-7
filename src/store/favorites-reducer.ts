import { createReducer } from '@reduxjs/toolkit';
import { RequestStatus } from '../const';
import type { Offer } from '../types/offer';
import { setAuthorizationStatus } from './action';
import { fetchFavorites, toggleFavorite } from './favorites-actions';

export type FavoritesState = {
  offers: Offer[];
  status: RequestStatus;
  requestId: string | null;
  pendingById: Partial<Record<Offer['id'], string>>;
};

const initialState: FavoritesState = {
  offers: [],
  status: RequestStatus.Idle,
  requestId: null,
  pendingById: {},
};

export const favoritesReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setAuthorizationStatus, () => initialState)
    .addCase(fetchFavorites.pending, (state, { meta }) => {
      state.status = RequestStatus.Loading;
      state.requestId = meta.requestId;
    })
    .addCase(fetchFavorites.fulfilled, (state, { payload, meta }) => {
      if (state.requestId === meta.requestId) {
        state.offers = payload;
        state.status = RequestStatus.Success;
        state.requestId = null;
      }
    })
    .addCase(fetchFavorites.rejected, (state, { meta }) => {
      if (state.requestId === meta.requestId) {
        state.status = RequestStatus.Error;
        state.requestId = null;
      }
    })
    .addCase(toggleFavorite.pending, (state, { meta }) => {
      state.pendingById[meta.arg] = meta.requestId;
    })
    .addCase(toggleFavorite.fulfilled, (state, { payload, meta }) => {
      if (state.pendingById[meta.arg] === meta.requestId) {
        delete state.pendingById[meta.arg];
        state.offers = state.offers.filter((offer) => offer.id !== meta.arg);

        if (payload.isFavorite) {
          state.offers.push(payload);
        }
      }
    })
    .addCase(toggleFavorite.rejected, (state, { meta }) => {
      if (state.pendingById[meta.arg] === meta.requestId) {
        delete state.pendingById[meta.arg];
      }
    });
});

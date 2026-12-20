import { createReducer } from '@reduxjs/toolkit';
import { RequestStatus } from '../const';
import type { Offer } from '../types/offer';
import { setAuthorizationStatus } from './action';
import { fetchFavorites, getFavoriteOfferId, toggleFavorite } from './favorites-actions';

export type FavoritesState = {
  offers: Offer[];
  status: RequestStatus;
  requestId: string | null;
  pendingById: Partial<Record<Offer['id'], string>>;
  favoriteStatusById: Partial<Record<Offer['id'], boolean>>;
};

const initialState: FavoritesState = {
  offers: [],
  status: RequestStatus.Idle,
  requestId: null,
  pendingById: {},
  favoriteStatusById: {},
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
        const favoriteIds = new Set(payload.map((offer) => offer.id));

        for (const id of Object.keys(state.favoriteStatusById)) {
          state.favoriteStatusById[id] = favoriteIds.has(id);
        }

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
      state.pendingById[getFavoriteOfferId(meta.arg)] = meta.requestId;
    })
    .addCase(toggleFavorite.fulfilled, (state, { payload, meta }) => {
      const id = getFavoriteOfferId(meta.arg);

      if (state.pendingById[id] === meta.requestId) {
        delete state.pendingById[id];
        state.favoriteStatusById[id] = payload.isFavorite;
        state.offers = state.offers.filter((offer) => offer.id !== id);

        if (payload.isFavorite) {
          state.offers.push(payload);
        }
      }
    })
    .addCase(toggleFavorite.rejected, (state, { meta }) => {
      const id = getFavoriteOfferId(meta.arg);

      if (state.pendingById[id] === meta.requestId) {
        delete state.pendingById[id];
      }
    });
});

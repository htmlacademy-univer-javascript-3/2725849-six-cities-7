import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import { APIRoute, AuthorizationStatus, RequestStatus } from '../const';
import type { Offer } from '../types/offer';
import type { FavoritesState } from './favorites-reducer';

type FavoritesThunkConfig = {
  extra: AxiosInstance;
  state: {
    favorites: FavoritesState;
    user: { authorizationStatus: AuthorizationStatus };
  };
};

type FavoriteResponse = Omit<Offer, 'previewImage'> & {
  previewImage?: string;
  images?: string[];
};

export const fetchFavorites = createAsyncThunk<Offer[], true | void, FavoritesThunkConfig>(
  'favorites/fetch',
  async (_, { extra: api, signal }) => {
    const { data } = await api.get<Offer[]>(APIRoute.Favorites, { signal });
    return data;
  },
  {
    condition: (refresh, { getState }) => {
      const { favorites, user } = getState();
      return user.authorizationStatus === AuthorizationStatus.Auth
        && favorites.status !== RequestStatus.Loading
        && Object.keys(favorites.pendingById).length === 0
        && (refresh === true || favorites.status === RequestStatus.Idle || favorites.status === RequestStatus.Error);
    },
  }
);

export const toggleFavorite = createAsyncThunk<Offer, Offer['id'], FavoritesThunkConfig>(
  'favorites/toggle',
  async (id, { extra: api, getState, signal }) => {
    const isFavorite = getState().favorites.offers.some((offer) => offer.id === id);
    const status = isFavorite ? 0 : 1;
    const { data } = await api.post<FavoriteResponse>(
      `${APIRoute.Favorites}/${encodeURIComponent(id)}/${status}`,
      undefined,
      { signal }
    );

    const { previewImage, images, ...offer } = data;
    return { ...offer, previewImage: previewImage ?? images?.[0] ?? 'img/ico-place.svg' };
  },
  {
    condition: (id, { getState }) => {
      const { favorites, user } = getState();
      return user.authorizationStatus === AuthorizationStatus.Auth
        && favorites.status === RequestStatus.Success
        && !favorites.pendingById[id];
    },
  }
);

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
    const { data } = await api.get<Offer[] | '' | null | undefined>(APIRoute.Favorites, { signal });

    if (data === '' || data === null || data === undefined) {
      return [];
    }

    if (!Array.isArray(data)) {
      throw new Error('Invalid favorites response.');
    }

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

type FavoriteTarget = Offer['id'] | { id: Offer['id']; initialIsFavorite: boolean };

export function getFavoriteOfferId(target: FavoriteTarget): Offer['id'] {
  return typeof target === 'string' ? target : target.id;
}

export const toggleFavorite = createAsyncThunk<Offer, FavoriteTarget, FavoritesThunkConfig>(
  'favorites/toggle',
  async (target, { extra: api, getState, signal }) => {
    const { favorites } = getState();
    const id = getFavoriteOfferId(target);
    const initialIsFavorite = typeof target === 'string' ? undefined : target.initialIsFavorite;
    const isFavorite = favorites.favoriteStatusById[id]
      ?? initialIsFavorite
      ?? favorites.offers.some((offer) => offer.id === id);
    const status = isFavorite ? 0 : 1;
    const { data } = await api.post<FavoriteResponse>(
      `${APIRoute.Favorites}/${encodeURIComponent(id)}/${status}`,
      undefined,
      { signal }
    );

    const { previewImage, images, ...offer } = data;
    return { ...offer, id, isFavorite: !isFavorite, previewImage: previewImage ?? images?.[0] ?? 'img/ico-place.svg' };
  },
  {
    condition: (target, { getState }) => {
      const { favorites, user } = getState();
      const id = getFavoriteOfferId(target);
      return user.authorizationStatus === AuthorizationStatus.Auth
        && favorites.status === RequestStatus.Success
        && !favorites.pendingById[id];
    },
  }
);

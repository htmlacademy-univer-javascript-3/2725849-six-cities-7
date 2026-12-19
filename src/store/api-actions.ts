import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { APIRoute, AuthorizationStatus } from '../const';
import { dropToken, saveToken } from '../services/token';
import type { Offer, OfferDetails } from '../types/offer';
import type { Review } from '../types/review';
import type { AuthInfo, LoginData } from '../types/user';
import { setAuthorizationStatus } from './action';
import type { AppThunk } from './index';

type ThunkConfig = {
  extra: AxiosInstance;
  rejectValue: 'not-found';
};

type OfferData = {
  offer: OfferDetails;
  reviews: Review[];
};

export const fetchOffers = createAsyncThunk<Offer[], void, ThunkConfig>(
  'offers/fetch',
  async (_, { extra: api, signal }) => {
    const { data } = await api.get<Offer[]>(APIRoute.Offers, { signal });
    return data;
  }
);

export const fetchOffer = createAsyncThunk<OfferData, Offer['id'], ThunkConfig>(
  'offer/fetch',
  async (id, { extra: api, signal, rejectWithValue }) => {
    const offerId = encodeURIComponent(id);
    const response = await api.get<OfferDetails>(`${APIRoute.Offers}/${offerId}`, { signal })
      .catch((error: unknown) => {
        if (isAxiosError(error) && error.response?.status === StatusCodes.NOT_FOUND) {
          return null;
        }

        throw error;
      });

    if (!response) {
      return rejectWithValue('not-found');
    }

    const { data: reviews } = await api.get<Review[]>(`${APIRoute.Comments}/${offerId}`, { signal });
    return { offer: response.data, reviews };
  }
);

function isUnauthorized(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === StatusCodes.UNAUTHORIZED;
}

export const checkAuth = createAsyncThunk<void, void, ThunkConfig>(
  'user/checkAuth',
  async (_, { dispatch, extra: api, signal }) => {
    try {
      const { data: { token, ...user } } = await api.get<AuthInfo>(APIRoute.Login, { signal });
      saveToken(token);
      dispatch(setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.Auth, user }));
    } catch (error) {
      if (isUnauthorized(error)) {
        dropToken();
      }

      dispatch(setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.NoAuth, user: null }));
    }
  }
);

export function login(credentials: LoginData): AppThunk<Promise<void>> {
  return async (dispatch, _getState, api) => {
    const { data: { token, ...user } } = await api.post<AuthInfo>(APIRoute.Login, credentials);
    saveToken(token);
    dispatch(setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.Auth, user }));
    void dispatch(fetchOffers());
  };
}

export const logout = createAsyncThunk<void, void, ThunkConfig>(
  'user/logout',
  async (_, { dispatch, extra: api, signal }) => {
    try {
      await api.delete(APIRoute.Logout, { signal });
    } catch (error) {
      if (!isUnauthorized(error)) {
        throw error;
      }
    }

    dropToken();
    dispatch(setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.NoAuth, user: null }));
    void dispatch(fetchOffers());
  }
);

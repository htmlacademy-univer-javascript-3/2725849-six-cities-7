import { createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { APIRoute } from '../const';
import type { Offer, OfferDetails } from '../types/offer';
import type { Review } from '../types/review';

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

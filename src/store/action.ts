import { createAction } from '@reduxjs/toolkit';
import type { AuthorizationStatus, City } from '../const';
import type { AuthUser } from '../types/user';

export const changeCity = createAction<City>('offers/changeCity');

export const setAuthorizationStatus = createAction<{
  authorizationStatus: AuthorizationStatus;
  user: AuthUser | null;
}>('user/setAuthorizationStatus');

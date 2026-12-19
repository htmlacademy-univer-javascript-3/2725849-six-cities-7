import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../const';
import type { AuthUser } from '../types/user';
import { setAuthorizationStatus } from './action';

type UserState = {
  authorizationStatus: AuthorizationStatus;
  user: AuthUser | null;
};

const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const userReducer = createReducer(initialState, (builder) => {
  builder.addCase(setAuthorizationStatus, (_state, action) => action.payload);
});

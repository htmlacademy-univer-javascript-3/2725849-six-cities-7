import { combineReducers } from '@reduxjs/toolkit';
import { offersReducer } from './offers-reducer';
import { userReducer } from './user-reducer';

export const reducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
});

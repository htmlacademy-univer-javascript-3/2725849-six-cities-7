import { combineReducers } from '@reduxjs/toolkit';
import { favoritesReducer } from './favorites-reducer';
import { offersReducer } from './offers-reducer';
import { userReducer } from './user-reducer';

export const reducer = combineReducers({
  offers: offersReducer,
  user: userReducer,
  favorites: favoritesReducer,
});

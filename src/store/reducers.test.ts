import { AuthorizationStatus, RequestStatus } from '../const';
import { makeOffer, testUser } from '../test/fixtures';
import { changeCity, setAuthorizationStatus } from './action';
import { fetchOffers } from './api-actions';
import { fetchFavorites, toggleFavorite } from './favorites-actions';
import { favoritesReducer } from './favorites-reducer';
import { offersReducer } from './offers-reducer';
import { reducer } from './reducer';
import { userReducer } from './user-reducer';

const unknownAction = { type: 'test/unknown' };

describe('offersReducer', () => {
  it('initializes the selected city and empty offer list', () => {
    expect(offersReducer(undefined, unknownAction)).toEqual({
      city: 'Paris',
      offers: [],
      offersStatus: RequestStatus.Idle,
      offersRequestId: null,
    });
  });

  it('updates only the city when a different tab is selected', () => {
    const initial = offersReducer(undefined, unknownAction);
    const result = offersReducer(initial, changeCity('Cologne'));

    expect(result).toEqual({ ...initial, city: 'Cologne' });
    expect(result.offers).toBe(initial.offers);
  });

  it('tracks a loading request and saves the server list on success', () => {
    const pending = offersReducer(undefined, fetchOffers.pending('offers-1', undefined));
    const offers = [makeOffer()];
    const result = offersReducer(pending, fetchOffers.fulfilled(offers, 'offers-1', undefined));

    expect(pending.offersStatus).toBe(RequestStatus.Loading);
    expect(result.offers).toEqual(offers);
    expect(result.offersStatus).toBe(RequestStatus.Success);
    expect(result.offersRequestId).toBeNull();
  });

  it('reports a failed request and keeps previously loaded data', () => {
    const initial = offersReducer(undefined, unknownAction);
    const offers = [makeOffer()];
    const pending = offersReducer({ ...initial, offers }, fetchOffers.pending('offers-2', undefined));
    const failed = offersReducer(pending, fetchOffers.rejected(new Error('Network error'), 'offers-2', undefined));

    expect(failed.offersStatus).toBe(RequestStatus.Error);
    expect(failed.offers).toBe(offers);
    expect(failed.offersRequestId).toBeNull();
  });

  it('ignores an older response after a new request has started', () => {
    const pending = offersReducer(undefined, fetchOffers.pending('current', undefined));

    expect(offersReducer(pending, fetchOffers.fulfilled([makeOffer()], 'older', undefined))).toBe(pending);
    expect(offersReducer(pending, fetchOffers.rejected(new Error('Timeout'), 'older', undefined))).toBe(pending);
  });
});

describe('userReducer', () => {
  it('starts with an unknown authorization status', () => {
    expect(userReducer(undefined, unknownAction)).toEqual({ authorizationStatus: AuthorizationStatus.Unknown, user: null });
  });

  it('stores the signed-in user and clears it on sign-out', () => {
    const authorized = setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.Auth, user: testUser });
    const unauthorized = setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.NoAuth, user: null });
    const inSession = userReducer(undefined, authorized);

    expect(inSession).toEqual({ authorizationStatus: AuthorizationStatus.Auth, user: testUser });
    expect(userReducer(inSession, unauthorized)).toEqual({ authorizationStatus: AuthorizationStatus.NoAuth, user: null });
  });
});

describe('favoritesReducer', () => {
  const offer = makeOffer({ isFavorite: true });

  it('starts with an empty list and no requests', () => {
    expect(favoritesReducer(undefined, unknownAction)).toEqual({
      offers: [], status: RequestStatus.Idle, requestId: null, pendingById: {}, favoriteStatusById: {},
    });
  });

  it('saves the server list when the request succeeds', () => {
    const loading = favoritesReducer(undefined, fetchFavorites.pending('favorites-1', undefined));
    const ready = favoritesReducer(loading, fetchFavorites.fulfilled([offer], 'favorites-1', undefined));

    expect(loading.status).toBe(RequestStatus.Loading);
    expect(ready.status).toBe(RequestStatus.Success);
    expect(ready.offers).toEqual([offer]);
    expect(ready.requestId).toBeNull();
  });

  it('records a list request failure', () => {
    const loading = favoritesReducer(undefined, fetchFavorites.pending('favorites-2', undefined));
    const failed = favoritesReducer(loading, fetchFavorites.rejected(new Error('Timeout'), 'favorites-2', undefined));

    expect(failed.status).toBe(RequestStatus.Error);
    expect(failed.requestId).toBeNull();
  });

  it('adds an offer once and removes it on a successful second change', () => {
    const add = favoritesReducer(undefined, toggleFavorite.pending('add', offer.id));
    const saved = favoritesReducer(add, toggleFavorite.fulfilled(offer, 'add', offer.id));
    const remove = favoritesReducer(saved, toggleFavorite.pending('remove', offer.id));
    const removed = favoritesReducer(remove, toggleFavorite.fulfilled({ ...offer, isFavorite: false }, 'remove', offer.id));

    expect(add.pendingById[offer.id]).toBe('add');
    expect(saved.offers).toEqual([offer]);
    expect(saved.favoriteStatusById[offer.id]).toBe(true);
    expect(saved.pendingById[offer.id]).toBeUndefined();
    expect(removed.offers).toEqual([]);
    expect(removed.favoriteStatusById[offer.id]).toBe(false);
  });

  it('unlocks the button and retains the list on a rejected change', () => {
    const initial = { ...favoritesReducer(undefined, unknownAction), offers: [offer] };
    const pending = favoritesReducer(initial, toggleFavorite.pending('remove', offer.id));
    const failed = favoritesReducer(pending, toggleFavorite.rejected(new Error('Failed'), 'remove', offer.id));

    expect(failed.pendingById[offer.id]).toBeUndefined();
    expect(failed.offers).toBe(initial.offers);
  });

  it('clears session data and ignores the previous session response', () => {
    const pending = favoritesReducer(undefined, toggleFavorite.pending('old-session', offer.id));
    const reset = favoritesReducer(pending, setAuthorizationStatus({ authorizationStatus: AuthorizationStatus.NoAuth, user: null }));

    expect(favoritesReducer(reset, toggleFavorite.fulfilled(offer, 'old-session', offer.id))).toBe(reset);
    expect(reset.offers).toEqual([]);
  });
});

it('keeps unrelated reducers unchanged when switching cities', () => {
  const initial = reducer(undefined, unknownAction);
  const result = reducer(initial, changeCity('Amsterdam'));

  expect(result.offers.city).toBe('Amsterdam');
  expect(result.user).toBe(initial.user);
  expect(result.favorites).toBe(initial.favorites);
});

import { AuthorizationStatus, RequestStatus } from '../const';
import { makeDetails, makeOffer, makeReview } from '../test/fixtures';
import { createTestStore } from '../test/test-utils';
import { fetchOffer, fetchOffers, postReview } from './api-actions';
import { fetchFavorites, toggleFavorite } from './favorites-actions';

describe('fetchOffers', () => {
  it('loads the offer list and stores it in Redux', async () => {
    const { store, apiMock } = createTestStore();
    const offers = [makeOffer()];
    apiMock.onGet('/offers').reply(200, offers);

    await expect(store.dispatch(fetchOffers()).unwrap()).resolves.toEqual(offers);
    expect(store.getState().offers.offers).toEqual(offers);
    expect(store.getState().offers.offersStatus).toBe(RequestStatus.Success);
  });

  it('keeps previously loaded offers when the server returns a non-array', async () => {
    const { store, apiMock } = createTestStore();
    const offers = [makeOffer()];
    apiMock.onGet('/offers').replyOnce(200, offers);
    apiMock.onGet('/offers').reply(200, { invalid: true });
    await store.dispatch(fetchOffers()).unwrap();

    const action = await store.dispatch(fetchOffers());

    expect(fetchOffers.rejected.match(action)).toBe(true);
    expect(store.getState().offers.offersStatus).toBe(RequestStatus.Error);
    expect(store.getState().offers.offers).toEqual(offers);
  });

  it('updates the request status when the server is unavailable', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers').networkError();

    const action = await store.dispatch(fetchOffers());

    expect(fetchOffers.rejected.match(action)).toBe(true);
    expect(store.getState().offers.offersStatus).toBe(RequestStatus.Error);
  });
});

describe('fetchOffer', () => {
  it('loads details, reviews and the first three nearby offers', async () => {
    const { store, apiMock } = createTestStore();
    const offer = makeDetails();
    const nearby = [1, 2, 3, 4].map((number) => makeOffer({ id: `near-${number}` }));
    const reviews = [makeReview()];
    apiMock.onGet('/offers/paris-room').reply(200, offer);
    apiMock.onGet('/offers/paris-room/nearby').reply(200, [makeOffer(), ...nearby]);
    apiMock.onGet('/comments/paris-room').reply(200, reviews);

    await expect(store.dispatch(fetchOffer(offer.id)).unwrap()).resolves.toEqual({
      offer,
      nearbyOffers: nearby.slice(0, 3),
      reviews,
    });
  });

  it('identifies a missing offer and skips dependent requests', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers/absent').reply(404);

    await expect(store.dispatch(fetchOffer('absent')).unwrap()).rejects.toBe('not-found');
    expect(apiMock.history.get.map(({ url }) => url)).toEqual(['/offers/absent']);
  });

  it('handles a related request failure separately from a missing offer', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers/paris-room').reply(200, makeDetails());
    apiMock.onGet('/offers/paris-room/nearby').reply(200, []);
    apiMock.onGet('/comments/paris-room').reply(503);

    const action = await store.dispatch(fetchOffer('paris-room'));

    expect(fetchOffer.rejected.match(action)).toBe(true);
    expect(action.payload).toBeUndefined();
  });
});

describe('postReview', () => {
  const review = { comment: 'The room was comfortable and the host was very helpful.', rating: 5 };

  it('posts the rating and comment for the correct offer', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const created = makeReview(review);
    apiMock.onPost('/comments/paris-room', review).reply(201, created);

    await expect(store.dispatch(postReview({ offerId: 'paris-room', review })).unwrap()).resolves.toEqual(created);
    expect(apiMock.history.post).toHaveLength(1);
  });

  it('reports a rejected review', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    apiMock.onPost('/comments/paris-room').reply(400);

    const action = await store.dispatch(postReview({ offerId: 'paris-room', review }));

    expect(postReview.rejected.match(action)).toBe(true);
  });
});

describe('favorites actions', () => {
  it('loads saved offers for an authorized user', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const offers = [makeOffer({ isFavorite: true })];
    apiMock.onGet('/favorite').reply(200, offers);

    await expect(store.dispatch(fetchFavorites()).unwrap()).resolves.toEqual(offers);
    expect(store.getState().favorites.offers).toEqual(offers);
  });

  it('treats a successful response without a body as an empty list', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    apiMock.onGet('/favorite').reply(204);

    await expect(store.dispatch(fetchFavorites()).unwrap()).resolves.toEqual([]);
    expect(store.getState().favorites.offers).toEqual([]);
  });

  it('reports a malformed favorites response without replacing the saved list', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const offers = [makeOffer({ isFavorite: true })];
    apiMock.onGet('/favorite').replyOnce(200, offers);
    apiMock.onGet('/favorite').reply(200, { invalid: true });
    await store.dispatch(fetchFavorites()).unwrap();

    const action = await store.dispatch(fetchFavorites(true));

    expect(fetchFavorites.rejected.match(action)).toBe(true);
    expect(store.getState().favorites.offers).toEqual(offers);
  });

  it('does not send the list request for a guest', async () => {
    const { store, apiMock } = createTestStore();
    const action = await store.dispatch(fetchFavorites());

    expect(fetchFavorites.rejected.match(action) && action.meta.condition).toBe(true);
    expect(apiMock.history.get).toHaveLength(0);
  });

  it('uses status 1 to add an offer and status 0 to remove it', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const offer = makeOffer();
    apiMock.onGet('/favorite').reply(200, []);
    apiMock.onPost('/favorite/paris-room/1').reply(201, { ...offer, isFavorite: true });
    apiMock.onPost('/favorite/paris-room/0').reply(200, offer);
    await store.dispatch(fetchFavorites());

    await store.dispatch(toggleFavorite(offer.id)).unwrap();
    expect(store.getState().favorites.offers).toEqual([{ ...offer, isFavorite: true }]);

    await store.dispatch(toggleFavorite(offer.id)).unwrap();
    expect(store.getState().favorites.offers).toEqual([]);
    expect(apiMock.history.post.map(({ url }) => url)).toEqual(['/favorite/paris-room/1', '/favorite/paris-room/0']);
  });

  it('keeps the saved list unchanged on a failed mutation', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const offer = makeOffer({ isFavorite: true });
    apiMock.onGet('/favorite').reply(200, [offer]);
    apiMock.onPost('/favorite/paris-room/0').reply(500);
    await store.dispatch(fetchFavorites());

    const action = await store.dispatch(toggleFavorite(offer.id));

    expect(toggleFavorite.rejected.match(action)).toBe(true);
    expect(store.getState().favorites.offers).toEqual([offer]);
    expect(store.getState().favorites.pendingById).toEqual({});
  });
});

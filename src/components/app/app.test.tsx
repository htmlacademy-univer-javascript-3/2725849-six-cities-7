import { screen } from '@testing-library/react';
import { AppRoute, AuthorizationStatus } from '../../const';
import { fetchOffers } from '../../store/api-actions';
import { makeDetails, makeOffer } from '../../test/fixtures';
import { createTestStore, renderApp } from '../../test/test-utils';

describe('App routes', () => {
  it('renders the main page at the root', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers').reply(200, [makeOffer()]);
    await store.dispatch(fetchOffers());
    renderApp(store);

    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(screen.getByText('Quiet Paris room')).toBeInTheDocument();
  });

  it('shows the login page for a guest at /login', () => {
    const { store } = createTestStore();
    renderApp(store, AppRoute.Login);

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('redirects an authorized user from /login to the main page', () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    apiMock.onGet('/favorite').reply(200, []);
    renderApp(store, AppRoute.Login);

    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(window.location.pathname).toBe(AppRoute.Main);
  });

  it('redirects a guest from /favorites to /login', () => {
    const { store } = createTestStore();
    renderApp(store, AppRoute.Favorites);

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(window.location.pathname).toBe(AppRoute.Login);
  });

  it('renders the favorites page for an authorized user', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    apiMock.onGet('/favorite').reply(200, [makeOffer({ isFavorite: true })]);
    renderApp(store, AppRoute.Favorites);

    expect(await screen.findByRole('heading', { name: 'Saved listing' })).toBeInTheDocument();
  });

  it('renders an offer page for its identifier', async () => {
    const { store, apiMock } = createTestStore();
    const offer = makeDetails();
    apiMock.onGet('/offers/paris-room').reply(200, offer);
    apiMock.onGet('/offers/paris-room/nearby').reply(200, []);
    apiMock.onGet('/comments/paris-room').reply(200, []);
    renderApp(store, '/offer/paris-room');

    expect(await screen.findByRole('heading', { name: offer.title })).toBeInTheDocument();
  });

  it('renders 404 for an unknown route', () => {
    const { store } = createTestStore();
    renderApp(store, '/unknown');

    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
  });

  it('redirects to 404 when the offer is missing on the server', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers/absent').reply(404);
    renderApp(store, '/offer/absent');

    expect(await screen.findByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(window.location.pathname).toBe(AppRoute.NotFound);
  });
});

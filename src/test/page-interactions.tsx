import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoute, AuthorizationStatus } from '../const';
import { checkAuth, fetchOffers } from '../store/api-actions';
import { makeDetails, makeOffer, makeReview, testUser } from './fixtures';
import { createTestStore, renderApp } from './test-utils';

const session = { ...testUser, token: 'test-session' };
const credentials = { email: testUser.email, password: 'Demo123' };

describe('main page', () => {
  it('sorts the visible offers and renders the selected city', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    const fixture = [
      makeOffer({ title: 'Large room', price: 120 }),
      makeOffer({ id: 'studio', title: 'Affordable studio', price: 40 }),
      makeOffer({ id: 'cologne', title: 'Room in Cologne', city: { ...makeOffer().city, name: 'Cologne' } }),
    ];
    apiMock.onGet('/offers').reply(200, fixture);
    await store.dispatch(fetchOffers());
    renderApp(store);

    expect(screen.getByText('2 places to stay in Paris')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sort by: Popular' }));
    await user.click(screen.getByRole('button', { name: 'Price: low to high' }));

    const cards = screen.getAllByRole('article');
    expect(within(cards[0]).getByRole('heading', { name: 'Affordable studio' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cologne' }));
    expect(screen.getByRole('heading', { name: 'Room in Cologne' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Hamburg' }));
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });

  it('retries after an offer loading error', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers').networkErrorOnce();
    apiMock.onGet('/offers').reply(200, [makeOffer()]);
    await store.dispatch(fetchOffers());
    renderApp(store);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load offers');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Quiet Paris room' })).toBeInTheDocument();
  });

  it('sends a guest to Login from a bookmark without trying to save it', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers').reply(200, [makeOffer()]);
    await store.dispatch(fetchOffers());
    renderApp(store);

    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(apiMock.history.post).toHaveLength(0);
  });
});

describe('authentication', () => {
  it('checks password format, saves the session on login and opens the main page', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    apiMock.onPost('/login', credentials).reply(200, session);
    apiMock.onGet('/offers').reply(200, []);
    apiMock.onGet('/favorite').reply(200, []);
    renderApp(store, AppRoute.Login);

    await user.type(screen.getByLabelText('E-mail'), credentials.email);
    await user.type(screen.getByLabelText('Password'), 'LettersOnly');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByRole('alert')).toHaveTextContent('one letter and one digit');
    expect(apiMock.history.post).toHaveLength(0);

    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), credentials.password);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText(testUser.email)).toBeInTheDocument();
    expect(window.location.pathname).toBe(AppRoute.Main);
    expect(localStorage.getItem('six-cities-token')).toBe(session.token);
  });

  it('retains the login details if authorization fails', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    apiMock.onPost('/login').reply(400);
    renderApp(store, AppRoute.Login);

    await user.type(screen.getByLabelText('E-mail'), credentials.email);
    await user.type(screen.getByLabelText('Password'), credentials.password);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not sign in');
    expect(screen.getByLabelText('Password')).toHaveValue(credentials.password);
    expect(window.location.pathname).toBe(AppRoute.Login);
  });

  it('restores a session and removes its token when signing out', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore(AuthorizationStatus.Unknown);
    localStorage.setItem('six-cities-token', session.token);
    apiMock.onGet('/login').reply(200, session);
    apiMock.onGet('/offers').reply(200, []);
    apiMock.onGet('/favorite').reply(200, []);
    apiMock.onDelete('/logout').reply(204);
    await store.dispatch(checkAuth());
    renderApp(store);

    expect(screen.getByText(testUser.email)).toBeInTheDocument();
    expect(apiMock.history.get[0].headers?.['X-Token']).toBe(session.token);
    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(localStorage.getItem('six-cities-token')).toBeNull();
    expect(apiMock.history.delete[0].headers?.['X-Token']).toBe(session.token);
  });
});

describe('Offer and Favorites pages', () => {
  it('lets an authorized user submit a review from the offer page', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const offer = makeDetails();
    const nearby = makeOffer({ id: 'nearby', title: 'Nearby room' });
    const comment = 'A very comfortable stay and a particularly helpful and friendly host.';
    apiMock.onGet('/favorite').reply(200, []);
    apiMock.onGet('/offers/paris-room').reply(200, offer);
    apiMock.onGet('/offers/paris-room/nearby').reply(200, [nearby]);
    apiMock.onGet('/comments/paris-room').reply(200, []);
    apiMock.onPost('/comments/paris-room', { comment, rating: 5 }).reply(201, makeReview({ comment, rating: 5 }));
    renderApp(store, '/offer/paris-room');

    const input = await screen.findByLabelText('Your review');
    expect(screen.getByRole('heading', { name: nearby.title })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Map of rental offers' })).getByAltText(offer.title)).toHaveAttribute('src', 'img/pin-active.svg');

    await user.click(screen.getByRole('radio', { name: 'perfect' }));
    fireEvent.change(input, { target: { value: comment } });
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByText(comment)).toBeInTheDocument();
    await waitFor(() => expect(input).toHaveValue(''));
  });

  it('shows the review list to a guest without an editing form', async () => {
    const { store, apiMock } = createTestStore();
    const review = makeReview();
    apiMock.onGet('/offers/paris-room').reply(200, makeDetails());
    apiMock.onGet('/offers/paris-room/nearby').reply(200, []);
    apiMock.onGet('/comments/paris-room').reply(200, [review]);
    renderApp(store, '/offer/paris-room');

    expect(await screen.findByText(review.comment)).toBeInTheDocument();
    expect(screen.queryByLabelText('Your review')).not.toBeInTheDocument();
  });

  it('removes the last saved offer and updates the header counter', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    apiMock.onGet('/favorite').reply(200, [makeOffer({ isFavorite: true })]);
    apiMock.onPost('/favorite/paris-room/0').reply(200, makeOffer());
    const { container } = renderApp(store, AppRoute.Favorites);

    const bookmark = await screen.findByRole('button', { name: 'In bookmarks' });
    expect(container.querySelector('.header__favorite-count')).toHaveTextContent('1');
    await user.click(bookmark);

    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
    expect(container.querySelector('.header__favorite-count')).toHaveTextContent('0');
  });

  it('returns to the main page through the 404 page link', async () => {
    const user = userEvent.setup();
    const { store } = createTestStore();
    renderApp(store, '/unknown');

    await user.click(screen.getByRole('link', { name: 'Go back to Main page' }));
    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
    expect(window.location.pathname).toBe(AppRoute.Main);
  });
});

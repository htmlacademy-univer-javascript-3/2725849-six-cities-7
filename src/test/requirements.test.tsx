import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthorizationStatus } from '../const';
import { fetchOffers } from '../store/api-actions';
import { getRatingWidth } from '../utils';
import { makeDetails, makeOffer, testUser } from './fixtures';
import { createTestStore, renderApp } from './test-utils';

describe('Final project requirements', () => {
  it('rounds a rating to the nearest whole star for display', () => {
    expect(getRatingWidth(2.1)).toBe('40%');
    expect(getRatingWidth(3.6)).toBe('80%');
    expect(getRatingWidth(4.9)).toBe('100%');
  });

  it('shows the place type and rounded stars on a search result', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers').reply(200, [makeOffer({ type: 'house', rating: 2.1 })]);
    await store.dispatch(fetchOffers());
    const { container } = renderApp(store);

    expect(screen.getByText('House')).toBeInTheDocument();
    expect(container.querySelector('.place-card__stars span')).toHaveStyle({ width: '40%' });
  });

  it('shows the precise rating and the singular guest label on an offer page', async () => {
    const { store, apiMock } = createTestStore();
    apiMock.onGet('/offers/paris-room').reply(200, makeDetails({ rating: 2.1, maxAdults: 1 }));
    apiMock.onGet('/offers/paris-room/nearby').reply(200, []);
    apiMock.onGet('/comments/paris-room').reply(200, []);
    const { container } = renderApp(store, '/offer/paris-room');

    expect(await screen.findByText('Max 1 adult')).toBeInTheDocument();
    expect(screen.getByText('Room')).toBeInTheDocument();
    expect(screen.getByText('2.1')).toBeInTheDocument();
    expect(container.querySelector('.offer__stars span')).toHaveStyle({ width: '40%' });
  });

  it('changes the search city when the suggested city on the sign-in page is clicked', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore();
    const offer = makeOffer({ city: { ...makeOffer().city, name: 'Cologne' } });
    apiMock.onGet('/offers').reply(200, [offer]);
    await store.dispatch(fetchOffers());
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.2);

    try {
      renderApp(store, '/login');
      await user.click(screen.getByRole('link', { name: 'Cologne' }));

      expect(window.location.pathname).toBe('/');
      expect(store.getState().offers.city).toBe('Cologne');
      expect(screen.getByRole('heading', { name: offer.title })).toBeInTheDocument();
    } finally {
      random.mockRestore();
    }
  });

  it('uses server favorites on entering the page, even if the header has a cached list', async () => {
    const user = userEvent.setup();
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    apiMock.onGet('/favorite').replyOnce(200, [makeOffer({ isFavorite: true })]);
    apiMock.onGet('/favorite').reply(200, []);
    renderApp(store);

    expect(await screen.findByText('1', { selector: '.header__favorite-count' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: new RegExp(testUser.email) }));

    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveClass('page__main--favorites-empty');
    expect(apiMock.history.get.filter((request) => request.url === '/favorite')).toHaveLength(2);
  });

  it('redirects unknown paths to the 404 page with the common header', () => {
    const { store } = createTestStore();
    renderApp(store, '/missing/route');

    expect(window.location.pathname).toBe('/404');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
  });
});
